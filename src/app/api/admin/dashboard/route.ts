import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

function csvEscape(val: unknown): string {
  const str = String(val ?? "");
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export async function GET(req: Request) {
  try {
    const admin = await getAdminSession();
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const cityFilter = searchParams.get("city") || "ALL";
    const format = searchParams.get("format") || "json";

    // Run sequentially so serverless/session-mode DB pools never exhaust connections
    const players = await prisma.player.findMany({
      include: { coupon: true },
      orderBy: { createdAt: "desc" },
    });
    const campaign = await prisma.campaignConfig.findUnique({ where: { id: "default" } });
    const winners = await prisma.winner.findMany({
      include: {
        coupon: { include: { player: true } },
      },
      orderBy: { rank: "asc" },
    });
    const auditLogs = await prisma.auditLog
      .findMany({ orderBy: { createdAt: "desc" }, take: 50 })
      .catch(() => []);
    const shareEvents = await prisma.clickEvent
      .findMany({ where: { eventType: "whatsapp_click", source: "ticket_share" } })
      .catch(() => []);

    const referralCountMap = new Map<string, number>();
    for (const p of players) {
      if (p.referredBy) {
        const key = p.referredBy.trim().toUpperCase();
        referralCountMap.set(key, (referralCountMap.get(key) || 0) + 1);
      }
    }

    const shareClickMap = new Map<string, number>();
    for (const ev of shareEvents) {
      const code = (ev.label || "").trim().toUpperCase();
      if (code.startsWith("SLRJ-")) {
        shareClickMap.set(code, (shareClickMap.get(code) || 0) + 1);
      }
    }

    const filteredPlayers = players.filter((p) => {
      if (cityFilter !== "ALL" && p.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
      if (search) {
        const hay = `${p.fullName} ${p.phone} ${p.email} ${p.businessName || ""} ${p.businessType || ""} ${p.city} ${p.coupon?.couponNumber || ""} ${p.referredBy || ""}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    if (format === "csv") {
      const headers = [
        "CouponNumber",
        "FullName",
        "WhatsAppPhone",
        "Email",
        "BusinessName",
        "BusinessType",
        "City",
        "Status",
        "ReferredBy",
        "ShareClicks",
        "ReferralsBrought",
        "RegisteredAt",
      ];
      const rows = filteredPlayers.map((p) => {
        const code = (p.coupon?.couponNumber || "").toUpperCase();
        return [
          p.coupon?.couponNumber || "",
          p.fullName,
          p.phone,
          p.email,
          p.businessName || "",
          p.businessType || "",
          p.city,
          p.coupon?.status || "ACTIVE",
          p.referredBy || "",
          shareClickMap.get(code) || 0,
          referralCountMap.get(code) || 0,
          p.createdAt.toISOString(),
        ];
      });
      const csv = [headers.map(csvEscape).join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\n");
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="slrj-new-year-2027-players.csv"',
        },
      });
    }

    // Daily registration chart data
    const dailyMap = new Map<string, number>();
    const cityMap = new Map<string, number>();

    for (const p of players) {
      const day = p.createdAt.toISOString().slice(0, 10);
      dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
      const cName = p.city.trim() || "Unknown";
      cityMap.set(cName, (cityMap.get(cName) || 0) + 1);
    }

    const registrationsPerDay = Array.from(dailyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, count]) => ({ date, count }));

    const cityBreakdown = Array.from(cityMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([city, count]) => ({ city, count }));

    const eligibleFreeCount = players.filter(
      (p) => p.amountPaid === 0 && p.coupon?.status === "ACTIVE" && p.coupon?.isUnlocked
    ).length;

    const totalReferrals = players.filter((p) => Boolean(p.referredBy)).length;
    const totalShareClicks = shareEvents.length;

    const topReferrers = players
      .map((p) => {
        const code = (p.coupon?.couponNumber || "").toUpperCase();
        return {
          couponNumber: p.coupon?.couponNumber || "",
          fullName: p.fullName,
          city: p.city,
          shareClicks: code ? shareClickMap.get(code) || 0 : 0,
          referrals: code ? referralCountMap.get(code) || 0 : 0,
        };
      })
      .filter((r) => r.referrals > 0 || r.shareClicks > 0)
      .sort((a, b) => b.referrals - a.referrals || b.shareClicks - a.shareClicks)
      .slice(0, 10);

    const enrichedPlayers = filteredPlayers.map((p) => {
      const code = (p.coupon?.couponNumber || "").toUpperCase();
      return {
        ...p,
        shareClicks: code ? shareClickMap.get(code) || 0 : 0,
        referralCount: code ? referralCountMap.get(code) || 0 : 0,
      };
    });

    return NextResponse.json({
      totalRegistrations: players.length,
      eligibleFreeCount,
      totalReferrals,
      totalShareClicks,
      topReferrers,
      registrationsPerDay,
      cityBreakdown,
      players: enrichedPlayers,
      campaign,
      winners,
      auditLogs,
    });
  } catch (err) {
    console.error("Admin dashboard error:", err);
    const e = err as { code?: string; message?: string };
    const safeCode = e?.code ? ` [${e.code}]` : "";
    const safeMsg = e?.message
      ? ` ${e.message.replace(/postgres(ql)?:\/\/\S+/gi, "[db]").slice(0, 140)}`
      : "";
    return NextResponse.json(
      { error: `Failed to load dashboard${safeCode}.${safeMsg}` },
      { status: 500 }
    );
  }
}
