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
  Search,
  Settings,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";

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
  const [confirmModal, setConfirmModal] = useState(false);

  const [drawing, setDrawing] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [slotTicker, setSlotTicker] = useState("SLRJ-2027-?????");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (cityFilter !== "ALL") params.set("city", cityFilter);

    const res = await fetch(`/api/admin/dashboard?${params.toString()}`);
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (res.ok) {
      const json: DashboardData = await res.json();
      setData(json);
      setCampaignForm((prev) => prev || json.campaign);
      if (json.campaign.drawCompleted) setRevealedCount(3);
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
    setRevealedCount(0);

    const tickerId = setInterval(() => {
      setSlotTicker(`SLRJ-2027-${String(Math.floor(Math.random() * 90000) + 10000)}`);
    }, 65);

    try {
      const res = await fetch("/api/admin/draw", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        clearInterval(tickerId);
        setDrawing(false);
        showToast(json.error || "Draw failed");
        return;
      }

      setTimeout(() => setRevealedCount(1), 1000);
      setTimeout(() => setRevealedCount(2), 2100);
      setTimeout(async () => {
        clearInterval(tickerId);
        setRevealedCount(3);
        setDrawing(false);
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, colors: ["#FFD700", "#F5B301", "#FFFFFF"] });
        showToast("3 Winners Selected & Logged!");
        await loadData();
      }, 3200);
    } catch {
      clearInterval(tickerId);
      setDrawing(false);
      showToast("Network error during draw");
    }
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
  const canRunDraw = !data.campaign.drawCompleted && new Date() >= new Date(data.campaign.drawDate);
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

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap gap-2">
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
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "TOTAL REGISTRATIONS", val: String(data.totalRegistrations) },
                { label: "TOP CITY", val: `${data.cityBreakdown[0]?.city || "—"} (${data.cityBreakdown[0]?.count || 0})` },
                {
                  label: "DRAW STATUS",
                  val: data.campaign.resultsPublished
                    ? "PUBLISHED LIVE"
                    : data.campaign.drawCompleted
                      ? "DRAWN (UNPUBLISHED)"
                      : "UPCOMING",
                },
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
              <div className="glass-luxury rounded-2xl p-6">
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white mb-5">
                  Registrations Per Day
                </h2>
                <div className="flex items-end gap-3 h-48 pt-4">
                  {data.registrationsPerDay.map((d, idx) => (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="font-mono text-[11px] text-yellow-200">{d.count}</span>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(10, (d.count / maxDaily) * 100)}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.06 }}
                        className="w-full rounded-t-lg bg-gradient-to-t from-[#F5B301] to-[#FFD700]"
                      />
                      <span className="font-mono text-[10px] text-slate-400 truncate max-w-full">
                        {d.date.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-luxury rounded-2xl p-6">
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white mb-4">
                  City Breakdown
                </h2>
                <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                  {data.cityBreakdown.map((c) => {
                    const pct = Math.round((c.count / Math.max(1, data.totalRegistrations)) * 100);
                    return (
                      <div key={c.city} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-white font-medium">{c.city}</span>
                          <span className="font-mono text-yellow-200">
                            {c.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.7 }}
                            className="h-full bg-gradient-to-r from-[#FFD700] to-pink-400 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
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
                    <th className="py-3">Status</th>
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
                      <td className="py-3 font-mono">{p.coupon?.status}</td>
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
                  Draw Date: {new Date(data.campaign.drawDate).toLocaleString()} • Eligible Coupons:{" "}
                  {data.totalRegistrations}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {!data.campaign.drawCompleted && (
                  <button
                    type="button"
                    disabled={!canRunDraw || drawing}
                    onClick={() => setConfirmModal(true)}
                    className="btn-gold-shine inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-xs font-bold uppercase tracking-widest"
                  >
                    <Sparkles className="h-4 w-4" />
                    {drawing
                      ? "DRAWING..."
                      : canRunDraw
                        ? "Run Draw"
                        : "Locked Until Draw Date"}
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
    </div>
  );
}
