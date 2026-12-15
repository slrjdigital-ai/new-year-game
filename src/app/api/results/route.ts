import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskWinnerName } from "@/lib/luckydraw";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  try {
    await ensureSeeded();
    const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });

    if (!campaign?.resultsPublished) {
      return NextResponse.json({
        published: false,
        drawCompleted: campaign?.drawCompleted ?? false,
        campaignName: campaign?.campaignName,
        drawDate: campaign?.drawDate,
        winners: [],
      });
    }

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
      published: true,
      drawCompleted: campaign.drawCompleted,
      campaignName: campaign.campaignName,
      drawDate: campaign.drawDate,
      winners: winners.map((w) => ({
        rank: w.rank,
        couponNumber: w.coupon.couponNumber,
        maskedName: maskWinnerName(w.coupon.player.fullName),
        city: w.coupon.player.city,
        prizeTitle: w.prizeTitle,
        drawnAt: w.drawnAt,
      })),
    });
  } catch (err) {
    console.error("Results fetch error:", err);
    return NextResponse.json({ error: "Failed to load results" }, { status: 500 });
  }
}
