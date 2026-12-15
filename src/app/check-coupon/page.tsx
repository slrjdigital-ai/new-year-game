"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Ticket, Trophy } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FireworksCanvas } from "@/components/FireworksCanvas";
import { WhatsAppUnlockStep } from "@/components/WhatsAppUnlockStep";

interface CouponResult {
  coupon: {
    playerId: string;
    couponNumber: string;
    playerName: string;
    city: string;
    status: "LOCKED" | "ACTIVE" | "WINNER" | "NOT_SELECTED";
    shareCount: number;
    shareTarget: number;
    isUnlocked: boolean;
    createdAt: string;
    winner: { rank: number; prizeTitle: string } | null;
  };
}

export default function CheckCouponPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CouponResult | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/coupon/check?q=${encodeURIComponent(query)}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Coupon not found");
        return;
      }
      setResult(json);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <FireworksCanvas />
      <Navbar />

      <main className="relative z-10 flex-1 mx-auto max-w-xl w-full px-4 py-14 sm:px-6">
        <div className="text-center mb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-yellow-300">
            TICKET VERIFICATION
          </span>
          <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-extrabold text-gold-shimmer">
            Check My Coupon
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Enter your WhatsApp number or coupon number (e.g., SLRJ-2027-00001).
          </p>
        </div>

        <form onSubmit={handleCheck} className="glass-luxury rounded-3xl p-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              suppressHydrationWarning
              required
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SLRJ-2027-00001 or +91 98200..."
              className="w-full rounded-xl border border-yellow-400/25 bg-[#070b22]/90 pl-10 pr-4 py-3 text-base sm:text-sm text-white placeholder-slate-500 focus:border-yellow-400 focus:outline-none"
            />
          </div>
          <button
            suppressHydrationWarning
            type="submit"
            disabled={loading}
            className="btn-gold-shine w-full rounded-xl py-3.5 text-xs font-bold uppercase tracking-widest"
          >
            {loading ? "SEARCHING..." : "CHECK COUPON STATUS"}
          </button>
        </form>

        {loading && <div className="mt-6 h-36 rounded-3xl bg-white/5 animate-pulse" />}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-2xl border border-red-500/40 bg-red-950/40 p-4 text-center text-xs text-red-200"
          >
            {error}
          </motion.div>
        )}

        {result && !result.coupon.isUnlocked && (
          <div className="mt-6">
            <WhatsAppUnlockStep
              playerId={result.coupon.playerId}
              fullName={result.coupon.playerName}
              initialShareCount={result.coupon.shareCount}
              shareTarget={result.coupon.shareTarget}
              onUnlocked={(couponNumber) =>
                setResult((prev) =>
                  prev
                    ? {
                        coupon: {
                          ...prev.coupon,
                          isUnlocked: true,
                          status: "ACTIVE",
                          couponNumber,
                        },
                      }
                    : prev
                )
              }
            />
          </div>
        )}

        {result && result.coupon.isUnlocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="mt-6 glass-luxury rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-yellow-400/20 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs text-yellow-300">
                <Ticket className="h-4 w-4" />
                {result.coupon.couponNumber}
              </div>
              <span
                className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                  result.coupon.status === "WINNER"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                    : result.coupon.status === "NOT_SELECTED"
                      ? "bg-slate-700/40 text-slate-300 border border-slate-500/40"
                      : "bg-yellow-400/15 text-yellow-200 border border-yellow-400/40"
                }`}
              >
                {result.coupon.status === "WINNER"
                  ? "WINNER!"
                  : result.coupon.status === "NOT_SELECTED"
                    ? "NOT SELECTED"
                    : "ACTIVE"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">PARTICIPANT</span>
                <span className="font-semibold text-white">{result.coupon.playerName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">CITY</span>
                <span className="font-semibold text-white">{result.coupon.city}</span>
              </div>
            </div>

            {result.coupon.winner && (
              <div className="rounded-2xl border border-yellow-400/50 bg-yellow-400/10 p-4 text-center">
                <Trophy className="mx-auto h-6 w-6 text-yellow-300 mb-1" />
                <div className="font-mono text-xs text-yellow-200">
                  RANK #{result.coupon.winner.rank} WINNER
                </div>
                <div className="mt-1 font-bold text-white">{result.coupon.winner.prizeTitle}</div>
              </div>
            )}
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
