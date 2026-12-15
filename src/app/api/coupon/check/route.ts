import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/security";
import { maskWinnerName } from "@/lib/luckydraw";
import { ensureSeeded } from "@/lib/seed";

export async function GET(req: Request) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    if (!q) {
      return NextResponse.json({ error: "Enter a coupon number or WhatsApp phone number." }, { status: 400 });
    }

    const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });
    const upperQ = q.toUpperCase();
    const phoneQ = normalizePhone(q);

    const coupon = await prisma.coupon.findFirst({
      where: {
        OR: [
          { couponNumber: upperQ },
          ...(phoneQ.length >= 8 ? [{ player: { phone: phoneQ } }] : []),
        ],
      },
      include: {
        player: { select: { fullName: true, city: true, createdAt: true } },
        winner: true,
      },
    });

    if (!coupon) {
      return NextResponse.json({ error: "No coupon found for that number or phone." }, { status: 404 });
    }

    const publicStatus = !coupon.isUnlocked
      ? "LOCKED"
      : campaign?.resultsPublished
        ? coupon.status
        : "ACTIVE";

    return NextResponse.json({
      coupon: {
        playerId: coupon.playerId,
        couponNumber: coupon.isUnlocked ? coupon.couponNumber : "LOCKED (Complete 20 WhatsApp Shares)",
        playerName: maskWinnerName(coupon.player.fullName),
        city: coupon.player.city,
        status: publicStatus,
        shareCount: coupon.shareCount,
        shareTarget: 20,
        isUnlocked: coupon.isUnlocked,
        createdAt: coupon.createdAt,
        winner:
          coupon.isUnlocked && campaign?.resultsPublished && coupon.winner
            ? { rank: coupon.winner.rank, prizeTitle: coupon.winner.prizeTitle }
            : null,
      },
      campaign: {
        campaignName: campaign?.campaignName,
        drawDate: campaign?.drawDate,
        resultsPublished: campaign?.resultsPublished,
      },
    });
  } catch (err) {
    console.error("Coupon check error:", err);
    return NextResponse.json({ error: "Failed to check coupon" }, { status: 500 });
  }
}
