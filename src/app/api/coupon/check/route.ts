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

    // Only reveal WINNER / NOT_SELECTED once results are published; otherwise show ACTIVE
    const publicStatus = campaign?.resultsPublished ? coupon.status : "ACTIVE";

    return NextResponse.json({
      coupon: {
        couponNumber: coupon.couponNumber,
        playerName: maskWinnerName(coupon.player.fullName),
        city: coupon.player.city,
        status: publicStatus,
        createdAt: coupon.createdAt,
        winner:
          campaign?.resultsPublished && coupon.winner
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
