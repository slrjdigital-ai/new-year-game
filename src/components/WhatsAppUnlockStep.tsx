"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Share2, Sparkles } from "lucide-react";

export function WhatsAppUnlockStep({
  playerId,
  fullName,
  initialShareCount,
  shareTarget = 5,
  onUnlocked,
}: {
  playerId: string;
  fullName: string;
  initialShareCount: number;
  shareTarget?: number;
  onUnlocked: (couponNumber: string, emailSent: boolean) => void;
}) {
  const [shareCount, setShareCount] = useState(initialShareCount);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const percentage = Math.min(100, Math.round((shareCount / shareTarget) * 100));

  const handleShareOnWhatsApp = async () => {
    setError(null);
    setSharing(true);

    const origin = typeof window !== "undefined" ? window.location.origin : "https://slrjdigital.in";
    const msg = encodeURIComponent(
      `🎉 Join the SLRJ Digital New Year 2027 Lucky Draw and win up to 75% OFF Website Development! Register for free here: ${origin}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");

    try {
      const res = await fetch("/api/coupon/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not record share.");
        return;
      }
      setShareCount(data.shareCount);
      if (data.isUnlocked && data.couponNumber) {
        onUnlocked(data.couponNumber, Boolean(data.emailSent));
      }
    } catch {
      setError("Network error recording share. Please try again.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-yellow-400/40 bg-yellow-400/15 text-yellow-300">
        <Lock className="h-7 w-7" />
      </div>

      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-yellow-300">
          STEP 2 OF 2 // UNLOCK YOUR COUPON
        </span>
        <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-extrabold text-white">
          Almost There, {fullName}!
        </h2>
        <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
          Share this New Year 2027 Lucky Draw offer link on WhatsApp to{" "}
          <strong className="text-yellow-300">{shareTarget} contacts</strong> to unlock your official{" "}
          <span className="font-mono text-yellow-200">SLRJ-2027</span> coupon number.
        </p>
      </div>

      {/* Live Share Percentage Bar */}
      <div className="rounded-2xl border border-yellow-400/30 bg-black/35 p-5 space-y-3">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-slate-300">
            SHARES COMPLETED: <strong className="text-white">{shareCount} / {shareTarget}</strong>
          </span>
          <span className="text-lg font-extrabold text-gold-shimmer">{percentage}%</span>
        </div>

        <div className="h-3.5 w-full rounded-full bg-white/10 overflow-hidden p-0.5">
          <motion.div
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-[#F5B301] via-[#FFD700] to-emerald-400 shadow-[0_0_16px_rgba(255,215,0,0.7)]"
          />
        </div>

        <div className="flex justify-between font-mono text-[10px] text-slate-400">
          <span>0%</span>
          <span>50% (10 shares)</span>
          <span className="text-yellow-300">100% UNLOCK!</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        disabled={sharing}
        onClick={handleShareOnWhatsApp}
        className="btn-gold-shine inline-flex w-full items-center justify-center gap-2.5 rounded-xl py-4 px-6 text-xs sm:text-sm font-bold uppercase tracking-wider"
      >
        <Share2 className="h-4 w-4" />
        {sharing
          ? "Recording Share..."
          : `Share on WhatsApp (${shareCount}/${shareTarget})`}
      </motion.button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-mono">
        <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
        <span>
          {shareTarget - shareCount} more {shareTarget - shareCount === 1 ? "share" : "shares"} remaining to reveal your golden ticket
        </span>
      </div>
    </div>
  );
}
