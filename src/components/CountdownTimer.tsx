"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { OFFER_CONFIG } from "@/lib/offerConfig";
import { trackEvent } from "@/lib/track";

function FlipUnit({
  label,
  val,
  reducedMotion,
}: {
  label: string;
  val: number;
  reducedMotion: boolean;
}) {
  const padded = String(val).padStart(2, "0");
  return (
    <div className="relative overflow-hidden rounded-2xl border border-yellow-400/35 bg-gradient-to-b from-[#111d42]/95 via-[#0a1128]/95 to-[#060a18]/98 px-2.5 py-3.5 sm:px-4 sm:py-4 text-center shadow-[0_14px_30px_-10px_rgba(0,0,0,0.85),0_0_24px_-8px_rgba(255,215,0,0.35)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-yellow-300/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[44%] h-px bg-black/45"
      />
      <div className="relative h-10 sm:h-12 flex items-center justify-center overflow-hidden">
        {reducedMotion ? (
          <span className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-extrabold text-gold-shimmer inline-block">
            {padded}
          </span>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.span
              key={padded}
              initial={{ rotateX: -85, opacity: 0, y: -12 }}
              animate={{ rotateX: 0, opacity: 1, y: 0 }}
              exit={{ rotateX: 85, opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-extrabold text-gold-shimmer inline-block drop-shadow-[0_2px_10px_rgba(255,215,0,0.25)]"
            >
              {padded}
            </motion.span>
          </AnimatePresence>
        )}
      </div>
      <div className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.22em] text-yellow-100/75">
        {label}
      </div>
    </div>
  );
}

export function CountdownTimer({ targetDate }: { targetDate: string }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [left, setLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  useEffect(() => {
    const target = new Date(targetDate).getTime();
    const update = () => {
      const diff = target - Date.now();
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
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-slate-300">
          This New Year offer window has ended. Message us on WhatsApp for current website pricing.
        </p>
        <a
          href={`https://wa.me/${OFFER_CONFIG.whatsappDigits}?text=${encodeURIComponent(
            "Hi SLRJ Digital! I missed the New Year 2027 offer deadline, can we still discuss a website for my business?"
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", "expired_countdown", "countdown")}
          className="btn-gold-shine inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-xs font-bold uppercase tracking-widest"
        >
          <MessageCircle className="h-4 w-4" />
          Chat on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
      <FlipUnit label="DAYS" val={left.days} reducedMotion={prefersReducedMotion} />
      <FlipUnit label="HOURS" val={left.hours} reducedMotion={prefersReducedMotion} />
      <FlipUnit label="MINS" val={left.minutes} reducedMotion={prefersReducedMotion} />
      <FlipUnit label="SECS" val={left.seconds} reducedMotion={prefersReducedMotion} />
    </div>
  );
}
