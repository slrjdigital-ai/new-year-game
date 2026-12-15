"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Trophy } from "lucide-react";

function FlipUnit({ label, val }: { label: string; val: number }) {
  const padded = String(val).padStart(2, "0");
  return (
    <div className="relative overflow-hidden rounded-2xl border border-yellow-400/35 bg-gradient-to-b from-[#111d42]/95 via-[#0a1128]/95 to-[#060a18]/98 px-2.5 py-3.5 sm:px-4 sm:py-4 text-center shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85),0_0_24px_-8px_rgba(255,215,0,0.35)]">
      {/* Subtle top gold reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-yellow-300/60 to-transparent"
      />
      {/* Split-flap center hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[44%] h-px bg-black/45"
      />
      <div className="relative h-10 sm:h-12 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={padded}
            initial={{ rotateX: -85, opacity: 0, y: -12 }}
            animate={{ rotateX: 0, opacity: 1, y: 0 }}
            exit={{ rotateX: 85, opacity: 0, y: 12 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-extrabold text-gold-shimmer inline-block drop-shadow-[0_2px_10px_rgba(255,215,0,0.25)]"
          >
            {padded}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.22em] text-yellow-100/75">
        {label}
      </div>
    </div>
  );
}

export function CountdownTimer({ targetDate }: { targetDate: string }) {
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  useEffect(() => {
    const isPreviewExpired =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("preview") === "expired";

    const target = new Date(targetDate).getTime();
    const update = () => {
      const diff = isPreviewExpired ? 0 : target - Date.now();
      if (diff <= 0) {
        setLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
        return;
      }
      setLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        expired: false,
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (left.expired) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col sm:flex-row items-center gap-3"
      >
        <Link
          href="/results"
          className="btn-gold-shine inline-flex items-center justify-center gap-2.5 rounded-2xl px-7 py-4 text-xs sm:text-sm font-bold uppercase tracking-widest shadow-[0_0_35px_rgba(255,215,0,0.55)]"
        >
          <Trophy className="h-4 w-4" />
          Check Draw Results
          <Sparkles className="h-4 w-4" />
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
      <FlipUnit label="DAYS" val={left.days} />
      <FlipUnit label="HOURS" val={left.hours} />
      <FlipUnit label="MINS" val={left.minutes} />
      <FlipUnit label="SECS" val={left.seconds} />
    </div>
  );
}
