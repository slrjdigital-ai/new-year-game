import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { selectThreeCryptoWinners } from "@/lib/luckydraw";

export async function POST() {
  try {
    const admin = await getAdminSession();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });
    if (!campaign) return NextResponse.json({ error: "Campaign not configured" }, { status: 404 });

    if (campaign.drawCompleted) {
      return NextResponse.json(
        { error: "The lucky draw has already been executed and locked." },
        { status: 409 }
      );
    }

    const now = new Date();
    if (now < campaign.drawDate) {
      return NextResponse.json(
        { error: `Draw cannot run before the scheduled draw date (${campaign.drawDate.toISOString()}).` },
        { status: 403 }
      );
    }

    const eligibleCoupons = await prisma.coupon.findMany({
      where: { status: "ACTIVE", isUnlocked: true },
      include: { player: true },
    });

    if (eligibleCoupons.length < 3) {
      return NextResponse.json(
        { error: "At least 3 active coupons are required to select 3 distinct winners." },
        { status: 400 }
      );
    }

    const [first, second, third] = selectThreeCryptoWinners(eligibleCoupons);
    const prizes = [campaign.prizeFirst, campaign.prizeSecond, campaign.prizeThird];
    const picked = [first, second, third];

    await prisma.$transaction(async (tx) => {
      await tx.coupon.updateMany({
        where: { status: "ACTIVE" },
        data: { status: "NOT_SELECTED" },
      });

      for (let i = 0; i < 3; i++) {
        await tx.coupon.update({
          where: { id: picked[i].id },
          data: { status: "WINNER" },
        });
        await tx.winner.create({
          data: {
            rank: i + 1,
            couponId: picked[i].id,
            prizeTitle: prizes[i],
            deliveryStatus: "PENDING",
          },
        });
      }

      await tx.campaignConfig.update({
        where: { id: "default" },
        data: { drawCompleted: true, registrationsOpen: false },
      });

      await tx.auditLog.create({
        data: {
          adminId: admin.sub,
          adminEmail: admin.email,
          action: "LUCKY_DRAW_EXECUTED",
          details: JSON.stringify({
            totalEligibleCoupons: eligibleCoupons.length,
            winners: picked.map((c, idx) => ({
              rank: idx + 1,
              couponNumber: c.couponNumber,
              playerId: c.playerId,
            })),
            executedAt: now.toISOString(),
          }),
        },
      });
    });

    const winners = await prisma.winner.findMany({
      include: { coupon: { include: { player: true } } },
      orderBy: { rank: "asc" },
    });

    return NextResponse.json({ winners });
  } catch (err) {
    console.error("Run draw error:", err);
    return NextResponse.json({ error: "Failed to execute lucky draw." }, { status: 500 });
  }
}

export async function PATCH() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });
  if (!campaign?.drawCompleted) {
    return NextResponse.json({ error: "Run the draw before publishing results." }, { status: 400 });
  }

  const updated = await prisma.campaignConfig.update({
    where: { id: "default" },
    data: { resultsPublished: true },
  });

  await prisma.auditLog.create({
    data: {
      adminId: admin.sub,
      adminEmail: admin.email,
      action: "RESULTS_PUBLISHED",
      details: JSON.stringify({ publishedAt: new Date().toISOString() }),
    },
  });

  return NextResponse.json({ campaign: updated });
}
