import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { selectThreeCryptoWinners } from "@/lib/luckydraw";

const TIER_PRIZES = [
  "Gold Launch — 50% off website development + 3 months free maintenance",
  "Silver Growth — 35% off website development + 2 months free maintenance",
  "Bronze Start — 25% off website development + 1 month free maintenance",
] as const;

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
        { error: `Draw can only run on or after ${campaign.drawDate.toISOString()}.` },
        { status: 403 }
      );
    }

    // Entry is free: only include free registrations (amountPaid = 0)
    const rawEligible = await prisma.coupon.findMany({
      where: {
        status: "ACTIVE",
        isUnlocked: true,
        player: { amountPaid: 0 },
      },
      include: {
        player: {
          select: { id: true, fullName: true, city: true },
        },
      },
    });

    // Guarantee one person can win only once by deduplicating on playerId
    const seenPlayers = new Set<string>();
    const eligibleCoupons = rawEligible.filter((c) => {
      if (seenPlayers.has(c.playerId)) return false;
      seenPlayers.add(c.playerId);
      return true;
    });

    if (eligibleCoupons.length < 3) {
      return NextResponse.json(
        { error: "At least 3 eligible free-registration coupons are required to run the draw." },
        { status: 400 }
      );
    }

    const [first, second, third] = selectThreeCryptoWinners(eligibleCoupons);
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
            prizeTitle: TIER_PRIZES[i],
            deliveryStatus: "PENDING",
          },
        });
      }

      await tx.campaignConfig.update({
        where: { id: "default" },
        data: {
          drawCompleted: true,
          registrationsOpen: false,
          prizeFirst: TIER_PRIZES[0],
          prizeSecond: TIER_PRIZES[1],
          prizeThird: TIER_PRIZES[2],
        },
      });

      await tx.auditLog.create({
        data: {
          adminId: admin.sub,
          adminEmail: admin.email,
          action: "LUCKY_DRAW_EXECUTED",
          details: JSON.stringify({
            executedAt: now.toISOString(),
            adminEmail: admin.email,
            totalEligibleCoupons: eligibleCoupons.length,
            winners: picked.map((c, idx) => ({
              rank: idx + 1,
              couponNumber: c.couponNumber,
              maskedName: c.player.fullName,
              city: c.player.city,
              prizeTitle: TIER_PRIZES[idx],
            })),
          }),
        },
      });
    });

    const winners = await prisma.winner.findMany({
      include: {
        coupon: {
          include: {
            player: { select: { fullName: true, city: true } },
          },
        },
      },
      orderBy: { rank: "asc" },
    });

    return NextResponse.json({
      eligibleCount: eligibleCoupons.length,
      winners: winners.map((w) => ({
        id: w.id,
        rank: w.rank,
        couponNumber: w.coupon.couponNumber,
        maskedName: w.coupon.player.fullName,
        city: w.coupon.player.city,
        prizeTitle: w.prizeTitle,
        deliveryStatus: w.deliveryStatus,
        drawnAt: w.drawnAt,
      })),
    });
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
