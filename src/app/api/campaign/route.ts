import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  try {
    await ensureSeeded();
    const [campaign, totalCoupons] = await Promise.all([
      prisma.campaignConfig.findUnique({ where: { id: "default" } }),
      prisma.coupon.count(),
    ]);
    return NextResponse.json({ campaign, totalCoupons });
  } catch (err) {
    console.error("Campaign fetch error:", err);
    return NextResponse.json({ error: "Failed to load campaign" }, { status: 500 });
  }
}
