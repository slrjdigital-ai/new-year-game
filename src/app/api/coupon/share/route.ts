import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendCouponEmail } from "@/lib/email";

const SHARE_TARGET = 20;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const playerId = searchParams.get("playerId");
    if (!playerId) {
      return NextResponse.json({ error: "playerId is required" }, { status: 400 });
    }

    const [coupon, campaign] = await Promise.all([
      prisma.coupon.findUnique({
        where: { playerId },
        include: { player: true },
      }),
      prisma.campaignConfig.findUnique({ where: { id: "default" } }),
    ]);

    if (!coupon) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    const percentage = Math.min(100, Math.round((coupon.shareCount / SHARE_TARGET) * 100));
    return NextResponse.json({
      playerId: coupon.playerId,
      fullName: coupon.player.fullName,
      city: coupon.player.city,
      campaignName: campaign?.campaignName || "SLRJ Digital New Year 2027 Lucky Draw",
      drawDate: campaign?.drawDate,
      shareCount: coupon.shareCount,
      shareTarget: SHARE_TARGET,
      percentage,
      isUnlocked: coupon.isUnlocked,
      couponNumber: coupon.isUnlocked ? coupon.couponNumber : null,
    });
  } catch (err) {
    console.error("Share status error:", err);
    return NextResponse.json({ error: "Failed to load share status" }, { status: 500 });
  }
}

const shareSchema = z.object({
  playerId: z.string().min(5),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = shareSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid playerId" }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { playerId: parsed.data.playerId },
      include: { player: true },
    });
    if (!coupon) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    const wasUnlocked = coupon.isUnlocked;
    const nextShareCount = Math.min(SHARE_TARGET, coupon.shareCount + 1);
    const nowUnlocked = wasUnlocked || nextShareCount >= SHARE_TARGET;

    const updated = await prisma.coupon.update({
      where: { id: coupon.id },
      data: {
        shareCount: nextShareCount,
        isUnlocked: nowUnlocked,
      },
    });

    const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });

    let emailSent = false;
    if (!wasUnlocked && nowUnlocked && campaign) {
      const emailRes = await sendCouponEmail({
        to: coupon.player.email,
        fullName: coupon.player.fullName,
        couponNumber: updated.couponNumber,
        campaignName: campaign.campaignName,
        drawDate: campaign.drawDate,
      });
      emailSent = emailRes.sent;
    }

    const percentage = Math.min(100, Math.round((updated.shareCount / SHARE_TARGET) * 100));

    return NextResponse.json({
      playerId: updated.playerId,
      fullName: coupon.player.fullName,
      city: coupon.player.city,
      campaignName: campaign?.campaignName || "SLRJ Digital New Year 2027 Lucky Draw",
      drawDate: campaign?.drawDate,
      shareCount: updated.shareCount,
      shareTarget: SHARE_TARGET,
      percentage,
      isUnlocked: updated.isUnlocked,
      couponNumber: updated.isUnlocked ? updated.couponNumber : null,
      emailSent,
    });
  } catch (err) {
    console.error("Share increment error:", err);
    return NextResponse.json({ error: "Failed to record share" }, { status: 500 });
  }
}
