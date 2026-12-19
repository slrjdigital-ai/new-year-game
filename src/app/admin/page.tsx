"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  Download,
  History,
  LogOut,
  Play,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  LuckyDrawPresentation,
  type PresentationWinner,
} from "@/components/LuckyDrawPresentation";

const REHEARSAL_DUMMY_WINNERS: PresentationWinner[] = [
  {
    rank: 1,
    couponNumber: "SLRJ-2027-00104",
    maskedName: "Ramesh Kumar",
    city: "Hyderabad",
    prizeTitle: "Gold Launch — 50% off website development + 3 months free maintenance",
  },
  {
    rank: 2,
    couponNumber: "SLRJ-2027-00219",
    maskedName: "Srinivas Rao",
    city: "Vijayawada",
    prizeTitle: "Silver Growth — 35% off website development + 2 months free maintenance",
  },
  {
    rank: 3,
    couponNumber: "SLRJ-2027-00382",
    maskedName: "Ananya Prasad",
    city: "Visakhapatnam",
    prizeTitle: "Bronze Start — 25% off website development + 1 month free maintenance",
  },
];

interface PlayerRow {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  createdAt: string;
  coupon: { couponNumber: string; status: string } | null;
}

interface WinnerRow {
  id: string;
  rank: number;
  prizeTitle: string;
  deliveryStatus: "PENDING" | "CONTACTED" | "DELIVERED";
  drawnAt: string;
  coupon: {
    couponNumber: string;
    player: { fullName: string; phone: string; email: string; city: string };
  };
}

interface CampaignData {
  campaignName: string;
  tagline: string;
  startDate: string;
  drawDate: string;
  prizeFirst: string;
  prizeSecond: string;
  prizeThird: string;
  registrationsOpen: boolean;
  drawCompleted: boolean;
  resultsPublished: boolean;
}

interface DashboardData {
  totalRegistrations: number;
  eligibleFreeCount?: number;
  totalReferrals?: number;
  totalShareClicks?: number;
  topReferrers?: {
    couponNumber: string;
    fullName: string;
    city: string;
    shareClicks: number;
    referrals: number;
  }[];
  registrationsPerDay: { date: string; count: number }[];
  cityBreakdown: { city: string; count: number }[];
  players: PlayerRow[];
  campaign: CampaignData;
  winners: WinnerRow[];
  auditLogs: { id: string; adminEmail: string; action: string; details: string; createdAt: string }[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [tab, setTab] = useState<"overview" | "players" | "draw" | "settings" | "audit">("overview");
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [sortAsc, setSortAsc] = useState(false);
  const [campaignForm, setCampaignForm] = useState<CampaignData | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PlayerRow | null>(null);
  const [deletingPlayer, setDeletingPlayer] = useState(false);

  const [drawing, setDrawing] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [presentationOpen, setPresentationOpen] = useState(false);
  const [presentationIsRehearsal, setPresentationIsRehearsal] = useState(false);
  const [presentationWinners, setPresentationWinners] = useState<PresentationWinner[]>([]);
  const [slotTicker, setSlotTicker] = useState("SLRJ-2027-?????");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoadError(null);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (cityFilter !== "ALL") params.set("city", cityFilter);

    try {
      const res = await fetch(`/api/admin/dashboard?${params.toString()}`);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setLoadError(errJson.error || `Dashboard failed to load (HTTP ${res.status}).`);
        return;
      }
      const json: DashboardData = await res.json();
      if (!json.campaign) {
        setLoadError("Campaign configuration is missing in the database.");
        return;
      }
      setData(json);
      setCampaignForm((prev) => prev || json.campaign);
      if (json.campaign.drawCompleted) setRevealedCount(3);
    } catch {
      setLoadError("Network error while loading admin dashboard.");
    }
  }, [router, search, cityFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignForm) return;
    const res = await fetch("/api/admin/campaign", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campaignForm),
    });
    if (res.ok) {
      showToast("Campaign settings updated.");
      await loadData();
    } else {
      const j = await res.json();
      showToast(j.error || "Failed to save settings");
    }
  };

  const executeDraw = async () => {
    setConfirmModal(false);
    setDrawing(true);

    try {
      const res = await fetch("/api/admin/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();
      if (!res.ok) {
        setDrawing(false);
        showToast(json.error || "Draw failed");
        return;
      }

      const savedWinners: PresentationWinner[] = (json.winners || []).map(
        (w: {
          rank: 1 | 2 | 3;
          couponNumber: string;
          maskedName: string;
          city: string;
          prizeTitle: string;
        }) => ({
          rank: w.rank,
          couponNumber: w.couponNumber,
          maskedName: w.maskedName,
          city: w.city,
          prizeTitle: w.prizeTitle,
        })
      );

      setDrawing(false);
      setRevealedCount(3);
      setPresentationWinners(savedWinners);
      setPresentationIsRehearsal(false);
      setPresentationOpen(true);
      showToast("3 Winners Selected & Saved!");
      await loadData();
    } catch {
      setDrawing(false);
      showToast("Network error during draw");
    }
  };

  const openRehearsalPresentation = () => {
    setPresentationWinners(REHEARSAL_DUMMY_WINNERS);
    setPresentationIsRehearsal(true);
    setPresentationOpen(true);
  };

  const openSavedReplay = () => {
    if (!data?.winners || data.winners.length === 0) return;
    const saved: PresentationWinner[] = data.winners.map((w) => ({
      rank: w.rank as 1 | 2 | 3,
      couponNumber: w.coupon.couponNumber,
      maskedName: w.coupon.player.fullName,
      city: w.coupon.player.city,
      prizeTitle: w.prizeTitle,
    }));
    setPresentationWinners(saved);
    setPresentationIsRehearsal(false);
    setPresentationOpen(true);
  };

  const handlePublishResults = async () => {
    const res = await fetch("/api/admin/draw", { method: "PATCH" });
    if (res.ok) {
      showToast("Results are now LIVE!");
      await loadData();
    }
  };

  const handleWinnerDelivery = async (winnerId: string, deliveryStatus: "PENDING" | "CONTACTED" | "DELIVERED") => {
    const res = await fetch(`/api/admin/winners/${winnerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryStatus }),
    });
    if (res.ok) {
      showToast(`Winner marked ${deliveryStatus}`);
      await loadData();
    }
  };

  const handleDeletePlayer = async () => {
    if (!deleteTarget) return;
    setDeletingPlayer(true);
    try {
      const res = await fetch(`/api/admin/players/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Failed to delete player.");
        return;
      }
      showToast(`Deleted player ${deleteTarget.fullName}.`);
      setDeleteTarget(null);
      await loadData();
    } catch {
      showToast("Network error while deleting player.");
    } finally {
      setDeletingPlayer(false);
    }
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass-luxury max-w-md w-full rounded-3xl border border-red-400/40 p-6 text-center space-y-4">
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
            Could Not Load Admin Dashboard
          </h2>
          <p className="text-xs text-red-200 break-words">{loadError}</p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={loadData}
              className="btn-gold-shine rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              Retry
            </button>
            <Link
              href="/admin/login"
              className="btn-glass rounded-xl px-5 py-2.5 text-xs font-semibold"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data || !campaignForm) {
    return (
      <div className="min-h-screen p-8 max-w-6xl mx-auto space-y-6">
        <div className="h-14 rounded-2xl bg-white/5 animate-pulse" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const maxDaily = Math.max(1, ...data.registrationsPerDay.map((d) => d.count));
  const eligibleCount = data.eligibleFreeCount ?? data.totalRegistrations;
  const isDrawDateReached = new Date() >= new Date(data.campaign.drawDate);
  const canRunDraw = !data.campaign.drawCompleted && eligibleCount >= 3 && isDrawDateReached;
  const sortedPlayers = [...data.players].sort((a, b) =>
    sortAsc
      ? a.fullName.localeCompare(b.fullName)
      : b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <div className="min-h-screen text-slate-100">
      <header className="sticky top-0 z-40 border-b border-yellow-400/20 bg-[#0a0f2c]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/slrj-logo.png"
              alt="SLRJ Digital"
              className="h-9 w-auto object-contain drop-shadow-[0_0_8px_rgba(192,132,252,0.35)]"
            />
            <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 font-mono text-[10px] text-purple-200">
              ADMIN • 2027 DRAW
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/results" className="text-xs font-mono text-slate-300 hover:text-yellow-200">
              Results Page
            </Link>
            <Link href="/" className="text-xs font-mono text-slate-300 hover:text-yellow-200">
              Offer Page
            </Link>
            <a
              href="/api/admin/dashboard?format=csv"
              className="btn-glass inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-mono"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/admin/logout", { method: "POST" });
                router.push("/admin/login");
              }}
              className="rounded-xl border border-yellow-400/20 p-2 text-slate-300 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className="fixed bottom-5 right-5 z-50 rounded-xl border border-yellow-400/60 bg-[#10163b] px-5 py-3 text-xs font-mono text-yellow-200 shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Confirmation Modal */}
      <AnimatePresence>
        {confirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 16 }}
              className="glass-luxury max-w-md w-full rounded-3xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-gold-shimmer">
                  Confirm Official Draw
                </h3>
                <button type="button" onClick={() => setConfirmModal(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                This will cryptographically select 3 distinct winning coupons from {data.totalRegistrations} entries and permanently lock the draw. This action is recorded in the Audit Log.
              </p>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setConfirmModal(false)} className="btn-glass rounded-xl px-4 py-2.5 text-xs">
                  Cancel
                </button>
                <button type="button" onClick={executeDraw} className="btn-gold-shine rounded-xl px-5 py-2.5 text-xs font-bold uppercase">
                  Confirm &amp; Spin Reels
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {[
            { id: "overview", label: "Dashboard & Charts", icon: BarChart3 },
            { id: "players", label: `Players (${data.totalRegistrations})`, icon: Users },
            { id: "draw", label: "Draw & Winners", icon: Trophy },
            { id: "settings", label: "Campaign Settings", icon: Settings },
            { id: "audit", label: "Audit Log", icon: History },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-mono uppercase transition ${
                  tab === t.id
                    ? "border-yellow-400 bg-gradient-to-r from-[#FFD700] to-[#F5B301] text-[#0A0F2C] font-bold"
                    : "border-yellow-400/20 bg-white/5 text-slate-300 hover:border-yellow-400/50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "TOTAL REGISTRATIONS", val: String(data.totalRegistrations) },
                { label: "REFERRALS BROUGHT", val: String(data.totalReferrals || 0) },
                { label: "SHARE CLICKS", val: String(data.totalShareClicks || 0) },
                { label: "TOP CITY", val: `${data.cityBreakdown[0]?.city || "—"} (${data.cityBreakdown[0]?.count || 0})` },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="glass-luxury rounded-2xl p-5"
                >
                  <div className="font-mono text-xs text-slate-400">{stat.label}</div>
                  <div className="mt-1 font-[family-name:var(--font-playfair)] text-3xl font-extrabold text-gold-shimmer">
                    {stat.val}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Registrations Per Day — Area & Line Graph */}
              <div className="glass-luxury rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    Registrations Per Day
                  </h2>
                  <span className="font-mono text-[11px] text-yellow-300/80 uppercase tracking-wider">
                    Daily Trend
                  </span>
                </div>

                {data.registrationsPerDay.length === 0 ? (
                  <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                    No registration data yet.
                  </div>
                ) : (
                  (() => {
                    const rows = data.registrationsPerDay;
                    const W = 460;
                    const H = 200;
                    const padL = 34;
                    const padR = 20;
                    const padT = 22;
                    const padB = 30;
                    const plotW = W - padL - padR;
                    const plotH = H - padT - padB;
                    const yMax = Math.max(2, maxDaily);

                    const pts = rows.map((d, i) => {
                      const x =
                        rows.length === 1
                          ? padL + plotW / 2
                          : padL + (i / (rows.length - 1)) * plotW;
                      const y = padT + plotH - (d.count / yMax) * plotH;
                      return { ...d, x, y };
                    });

                    const linePath = pts
                      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                      .join(" ");
                    const areaPath =
                      pts.length > 1
                        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${padT + plotH} L ${pts[0].x.toFixed(1)} ${padT + plotH} Z`
                        : "";

                    const yTicks = [0, Math.ceil(yMax / 2), yMax];

                    return (
                      <div className="w-full overflow-x-auto">
                        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-52 overflow-visible">
                          <defs>
                            <linearGradient id="regAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#FFD700" stopOpacity="0.38" />
                              <stop offset="100%" stopColor="#FFD700" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>

                          {/* Horizontal Gridlines & Y-Axis Labels */}
                          {yTicks.map((tick) => {
                            const ty = padT + plotH - (tick / yMax) * plotH;
                            return (
                              <g key={tick}>
                                <line
                                  x1={padL}
                                  y1={ty}
                                  x2={W - padR}
                                  y2={ty}
                                  stroke="rgba(255,255,255,0.09)"
                                  strokeDasharray="4 4"
                                />
                                <text
                                  x={padL - 8}
                                  y={ty + 3}
                                  textAnchor="end"
                                  className="fill-slate-400 text-[10px] font-mono"
                                >
                                  {tick}
                                </text>
                              </g>
                            );
                          })}

                          {/* Axes */}
                          <line
                            x1={padL}
                            y1={padT}
                            x2={padL}
                            y2={padT + plotH}
                            stroke="rgba(255,255,255,0.18)"
                          />
                          <line
                            x1={padL}
                            y1={padT + plotH}
                            x2={W - padR}
                            y2={padT + plotH}
                            stroke="rgba(255,255,255,0.18)"
                          />

                          {/* Area Fill (multi-point) or Slim Bar (single point) */}
                          {pts.length > 1 ? (
                            <>
                              <motion.path
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6 }}
                                d={areaPath}
                                fill="url(#regAreaGrad)"
                              />
                              <motion.path
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.8 }}
                                d={linePath}
                                fill="none"
                                stroke="#FFD700"
                                strokeWidth={2.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </>
                          ) : (
                            <motion.rect
                              initial={{ height: 0, y: padT + plotH }}
                              animate={{
                                height: padT + plotH - pts[0].y,
                                y: pts[0].y,
                              }}
                              transition={{ duration: 0.5 }}
                              x={pts[0].x - 16}
                              width={32}
                              rx={6}
                              fill="url(#regAreaGrad)"
                              stroke="#FFD700"
                              strokeWidth={1.5}
                            />
                          )}

                          {/* Data Points + Labels */}
                          {pts.map((p) => (
                            <g key={p.date}>
                              <circle
                                cx={p.x}
                                cy={p.y}
                                r={5}
                                fill="#0A0F2C"
                                stroke="#FFD700"
                                strokeWidth={2.5}
                              />
                              <text
                                x={p.x}
                                y={p.y - 10}
                                textAnchor="middle"
                                className="fill-yellow-200 text-[11px] font-mono font-bold"
                              >
                                {p.count}
                              </text>
                              <text
                                x={p.x}
                                y={padT + plotH + 18}
                                textAnchor="middle"
                                className="fill-slate-400 text-[10px] font-mono"
                              >
                                {p.date.slice(5)}
                              </text>
                            </g>
                          ))}
                        </svg>
                      </div>
                    );
                  })()
                )}
              </div>

              {/* City Breakdown — Donut Chart + Legend */}
              <div className="glass-luxury rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    City Breakdown
                  </h2>
                  <span className="font-mono text-[11px] text-yellow-300/80 uppercase tracking-wider">
                    Distribution
                  </span>
                </div>

                {data.cityBreakdown.length === 0 ? (
                  <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                    No city data yet.
                  </div>
                ) : (
                  (() => {
                    const palette = [
                      "#FFD700",
                      "#FF3D9A",
                      "#2F6BFF",
                      "#34D399",
                      "#A78BFA",
                      "#FB923C",
                    ];
                    const total = Math.max(1, data.totalRegistrations);
                    const r = 56;
                    const circ = 2 * Math.PI * r;
                    let cumulativePct = 0;

                    return (
                      <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                        {/* SVG Donut Graph */}
                        <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                          <svg viewBox="0 0 148 148" className="w-full h-full -rotate-90">
                            <circle
                              cx="74"
                              cy="74"
                              r={r}
                              fill="none"
                              stroke="rgba(255,255,255,0.08)"
                              strokeWidth="18"
                            />
                            {data.cityBreakdown.map((c, idx) => {
                              const frac = c.count / total;
                              const dashLen = frac * circ;
                              const dashOffset = -cumulativePct * circ;
                              cumulativePct += frac;
                              const color = palette[idx % palette.length];
                              return (
                                <motion.circle
                                  key={c.city}
                                  cx="74"
                                  cy="74"
                                  r={r}
                                  fill="none"
                                  stroke={color}
                                  strokeWidth="18"
                                  strokeDasharray={`${dashLen} ${circ - dashLen}`}
                                  strokeDashoffset={dashOffset}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                                />
                              );
                            })}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="font-mono text-[10px] text-slate-400 uppercase">
                              Total
                            </span>
                            <span className="font-[family-name:var(--font-playfair)] text-2xl font-extrabold text-gold-shimmer">
                              {data.totalRegistrations}
                            </span>
                          </div>
                        </div>

                        {/* Legend */}
                        <div className="flex-1 w-full space-y-2.5 max-h-48 overflow-y-auto pr-1">
                          {data.cityBreakdown.map((c, idx) => {
                            const pct = Math.round((c.count / total) * 100);
                            const color = palette[idx % palette.length];
                            return (
                              <div
                                key={c.city}
                                className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-xs"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: color }}
                                  />
                                  <span className="text-white font-medium capitalize truncate">
                                    {c.city}
                                  </span>
                                </div>
                                <span className="font-mono text-yellow-200 shrink-0">
                                  {c.count} ({pct}%)
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            </div>

            {/* Top Referrers Leaderboard */}
            <div className="glass-luxury rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    WhatsApp Share &amp; Referral Analytics
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tracks unique ticket referral sign-ups (`?ref=`) and WhatsApp share button clicks.
                  </p>
                </div>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-200">
                  {data.totalReferrals || 0} VERIFIED REFERRALS
                </span>
              </div>

              {!data.topReferrers || data.topReferrers.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No share clicks or referral sign-ups recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 font-mono text-[10px] uppercase text-slate-400">
                      <tr>
                        <th className="py-2 pr-4">Ticket #</th>
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">City</th>
                        <th className="py-2 pr-4 text-right">Share Clicks</th>
                        <th className="py-2 text-right">Referrals</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {data.topReferrers.map((r) => (
                        <tr key={r.couponNumber} className="hover:bg-white/[0.03]">
                          <td className="py-2.5 pr-4 font-mono text-yellow-300 font-semibold">
                            {r.couponNumber}
                          </td>
                          <td className="py-2.5 pr-4 text-white">{r.fullName}</td>
                          <td className="py-2.5 pr-4 text-slate-300">{r.city}</td>
                          <td className="py-2.5 pr-4 text-right font-mono text-slate-200">
                            {r.shareClicks}
                          </td>
                          <td className="py-2.5 text-right font-mono font-bold text-emerald-300">
                            {r.referrals}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "players" && (
          <div className="glass-luxury rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, phone, email, coupon..."
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] pl-9 pr-3 py-2.5 text-xs text-white"
                />
              </div>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2.5 text-xs text-white"
              >
                <option value="ALL">All Cities</option>
                {data.cityBreakdown.map((c) => (
                  <option key={c.city} value={c.city}>
                    {c.city}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSortAsc((s) => !s)}
                className="btn-glass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-mono"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortAsc ? "Name A-Z" : "Newest"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-yellow-400/20 font-mono text-[11px] text-slate-400 uppercase">
                    <th className="py-3 pr-4">Coupon</th>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">WhatsApp</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">City</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {sortedPlayers.map((p) => (
                    <tr key={p.id} className="hover:bg-yellow-400/5 transition">
                      <td className="py-3 pr-4 font-mono font-bold text-yellow-300">
                        {p.coupon?.couponNumber}
                      </td>
                      <td className="py-3 pr-4 font-medium text-white">{p.fullName}</td>
                      <td className="py-3 pr-4 font-mono text-slate-300">{p.phone}</td>
                      <td className="py-3 pr-4 text-slate-300">{p.email}</td>
                      <td className="py-3 pr-4 text-slate-300">{p.city}</td>
                      <td className="py-3 pr-4 font-mono">{p.coupon?.status}</td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Delete ${p.fullName}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-red-300 transition hover:border-red-400/60 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "draw" && (
          <div className="glass-luxury rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
                  Cryptographic Lucky Draw Engine
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Draw Date: {new Date(data.campaign.drawDate).toLocaleString()} • Eligible Free Tickets:{" "}
                  <strong className={eligibleCount < 3 ? "text-amber-300" : "text-emerald-300"}>
                    {eligibleCount}
                  </strong>
                  {eligibleCount < 3 && !data.campaign.drawCompleted && " (Need at least 3 to run draw)"}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={openRehearsalPresentation}
                  className="btn-glass inline-flex items-center gap-2 rounded-xl border-amber-400/40 px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-amber-200 hover:border-amber-300"
                >
                  <Play className="h-4 w-4 text-amber-300" />
                  Rehearsal Mode
                </button>

                {!data.campaign.drawCompleted && (
                  <button
                    type="button"
                    disabled={!canRunDraw || drawing}
                    onClick={() => setConfirmModal(true)}
                    className="btn-gold-shine inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-xs font-bold uppercase tracking-widest"
                  >
                    <Sparkles className="h-4 w-4" />
                    {drawing
                      ? "SAVING & LAUNCHING..."
                      : !isDrawDateReached
                        ? "Locked Until Draw Date"
                        : eligibleCount < 3
                          ? "Need 3+ Free Tickets"
                          : "Run Draw"}
                  </button>
                )}

                {data.campaign.drawCompleted && data.winners.length > 0 && (
                  <button
                    type="button"
                    onClick={openSavedReplay}
                    className="btn-glass inline-flex items-center gap-2 rounded-xl border-yellow-400/50 px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-yellow-200"
                  >
                    <Play className="h-4 w-4 text-yellow-300" />
                    Replay Presentation
                  </button>
                )}

                {data.campaign.drawCompleted && !data.campaign.resultsPublished && (
                  <button
                    type="button"
                    onClick={handlePublishResults}
                    className="btn-gold-shine inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-xs font-bold uppercase tracking-widest"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Publish Results
                  </button>
                )}
              </div>
            </div>

            {drawing && (
              <div className="rounded-2xl border-2 border-yellow-400 bg-black/50 p-6 text-center">
                <div className="font-mono text-xs text-yellow-300 mb-2">SELECTING WINNER #{revealedCount + 1}...</div>
                <div className="font-mono text-3xl sm:text-5xl font-extrabold text-gold-shimmer">
                  {slotTicker}
                </div>
              </div>
            )}

            {data.winners.length > 0 && (
              <div className="grid gap-4 md:grid-cols-3">
                {data.winners.slice(0, revealedCount).map((w) => (
                  <motion.div
                    key={w.id}
                    initial={{ opacity: 0, rotateX: 90 }}
                    animate={{ opacity: 1, rotateX: 0 }}
                    className="rounded-2xl border border-yellow-400/40 bg-[#070b22] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-yellow-300 font-bold">RANK #{w.rank}</span>
                      <span className="text-white font-bold">{w.coupon.couponNumber}</span>
                    </div>
                    <div className="text-sm font-bold text-white">{w.coupon.player.fullName}</div>
                    <div className="text-xs text-slate-300 space-y-0.5">
                      <div>WhatsApp: {w.coupon.player.phone}</div>
                      <div>Email: {w.coupon.player.email}</div>
                      <div>City: {w.coupon.player.city}</div>
                    </div>
                    <div className="text-xs text-yellow-200 font-semibold">{w.prizeTitle}</div>
                    <select
                      value={w.deliveryStatus}
                      onChange={(e) =>
                        handleWinnerDelivery(w.id, e.target.value as "PENDING" | "CONTACTED" | "DELIVERED")
                      }
                      className="w-full rounded-lg border border-yellow-400/25 bg-[#0a0f2c] px-3 py-2 text-xs text-white"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="DELIVERED">DELIVERED</option>
                    </select>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "settings" && (
          <form onSubmit={handleSaveSettings} className="glass-luxury rounded-2xl p-6 space-y-4 max-w-3xl">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
              Campaign Settings
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">Campaign Name</label>
                <input
                  type="text"
                  value={campaignForm.campaignName}
                  onChange={(e) => setCampaignForm({ ...campaignForm, campaignName: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">Tagline</label>
                <input
                  type="text"
                  value={campaignForm.tagline}
                  onChange={(e) => setCampaignForm({ ...campaignForm, tagline: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">Start Date</label>
                <input
                  type="datetime-local"
                  value={campaignForm.startDate.slice(0, 16)}
                  onChange={(e) => setCampaignForm({ ...campaignForm, startDate: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">Draw Date</label>
                <input
                  type="datetime-local"
                  value={campaignForm.drawDate.slice(0, 16)}
                  onChange={(e) => setCampaignForm({ ...campaignForm, drawDate: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2.5 text-sm text-white"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">1st Prize</label>
                <input
                  type="text"
                  value={campaignForm.prizeFirst}
                  onChange={(e) => setCampaignForm({ ...campaignForm, prizeFirst: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">2nd Prize</label>
                <input
                  type="text"
                  value={campaignForm.prizeSecond}
                  onChange={(e) => setCampaignForm({ ...campaignForm, prizeSecond: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] text-slate-300 mb-1">3rd Prize</label>
                <input
                  type="text"
                  value={campaignForm.prizeThird}
                  onChange={(e) => setCampaignForm({ ...campaignForm, prizeThird: e.target.value })}
                  className="w-full rounded-xl border border-yellow-400/20 bg-[#070b22] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <label className="flex items-center gap-2.5 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={campaignForm.registrationsOpen}
                onChange={(e) => setCampaignForm({ ...campaignForm, registrationsOpen: e.target.checked })}
                className="h-4 w-4 accent-yellow-400"
              />
              Enable Player Registrations
            </label>
            <button type="submit" className="btn-gold-shine rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest">
              Save Campaign Settings
            </button>
          </form>
        )}

        {tab === "audit" && (
          <div className="glass-luxury rounded-2xl p-6">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white mb-4">
              Draw &amp; Admin Audit Log
            </h2>
            <div className="divide-y divide-white/10">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="py-3 flex flex-wrap justify-between gap-2 text-xs">
                  <div>
                    <span className="font-mono font-bold text-yellow-300">{log.action}</span>
                    <span className="mx-2 text-slate-500">•</span>
                    <span className="text-slate-300">{log.adminEmail}</span>
                    <div className="font-mono text-[11px] text-slate-400 mt-0.5">{log.details}</div>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="glass-luxury w-full max-w-md rounded-2xl border border-red-400/35 p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    Delete Player?
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">
                    This will permanently remove{" "}
                    <strong className="text-white">{deleteTarget.fullName}</strong> (
                    <span className="font-mono text-yellow-300">
                      {deleteTarget.coupon?.couponNumber || "No coupon"}
                    </span>
                    ) and their coupon from the database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deletingPlayer}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deletingPlayer}
                  className="btn-glass rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeletePlayer}
                  disabled={deletingPlayer}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{deletingPlayer ? "Deleting..." : "Delete Player"}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <LuckyDrawPresentation
        open={presentationOpen}
        onClose={() => setPresentationOpen(false)}
        winners={presentationWinners}
        totalTickets={presentationIsRehearsal ? 250 : eligibleCount}
        isRehearsal={presentationIsRehearsal}
        ticketNumbers={
          presentationIsRehearsal
            ? undefined
            : data.players
                .map((p) => p.coupon?.couponNumber)
                .filter((n): n is string => Boolean(n))
        }
      />
    </div>
  );
}
