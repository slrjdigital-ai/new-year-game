"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { CheckCircle2, Download, Share2, Sparkles } from "lucide-react";

const GLYPHS = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function SlotChar({
  char,
  index,
  isLocked,
  tick,
}: {
  char: string;
  index: number;
  isLocked: boolean;
  tick: number;
}) {
  const isDash = char === "-";
  const scrambled = isDash
    ? "-"
    : GLYPHS[(tick * 7 + index * 13) % GLYPHS.length];

  return (
    <motion.span
      initial={false}
      animate={
        isLocked
          ? { scale: [1.28, 1], y: [4, 0] }
          : { scale: 1, y: 0 }
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center justify-center font-mono font-extrabold transition-colors duration-200 ${
        isDash
          ? "w-3 sm:w-4 text-yellow-300/70"
          : isLocked
          ? "h-10 w-7 sm:h-12 sm:w-9 rounded-lg border border-yellow-300/60 bg-yellow-400/15 text-gold-shimmer shadow-[0_0_16px_-4px_rgba(255,215,0,0.65)]"
          : "h-10 w-7 sm:h-12 sm:w-9 rounded-lg border border-yellow-400/20 bg-black/35 text-yellow-200/70"
      } text-xl sm:text-2xl`}
    >
      {isLocked ? char : scrambled}
    </motion.span>
  );
}

export function CouponTicket({
  couponNumber,
  fullName,
  city,
  campaignName,
  drawDate,
}: {
  couponNumber: string;
  fullName: string;
  city: string;
  campaignName: string;
  drawDate: string;
}) {
  const [revealedChars, setRevealedChars] = useState(0);
  const [tick, setTick] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const effectiveRevealedChars = prefersReducedMotion ? couponNumber.length : revealedChars;
  const isFullyRevealed = effectiveRevealedChars >= couponNumber.length;

  // Celebration confetti explosion + per-character slot tumbler reveal
  useEffect(() => {
    if (prefersReducedMotion) return;

    confetti({
      particleCount: 95,
      spread: 80,
      origin: { y: 0.55 },
      colors: ["#FFD700", "#F5B301", "#FFFFFF", "#C084FC", "#F472B6"],
    });
    setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#FFD700", "#F5B301", "#FFFFFF"],
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#FFD700", "#F5B301", "#FFFFFF"],
      });
    }, 350);

    const rollId = setInterval(() => {
      setTick((t) => t + 1);
    }, 55);

    const stepId = setInterval(() => {
      setRevealedChars((c) => {
        if (c >= couponNumber.length) {
          clearInterval(stepId);
          clearInterval(rollId);
          return c;
        }
        return c + 1;
      });
    }, 110);

    return () => {
      clearInterval(rollId);
      clearInterval(stepId);
    };
  }, [couponNumber, prefersReducedMotion]);

  const handleDownloadImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1000, 480);
    grad.addColorStop(0, "#0a0f2c");
    grad.addColorStop(0.5, "#191547");
    grad.addColorStop(1, "#0a0f2c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1000, 480);

    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, 960, 440);

    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("SLRJ DIGITAL  •  SLRJDIGITAL.IN", 64, 88);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px serif";
    ctx.fillText(campaignName.toUpperCase(), 64, 142);

    ctx.fillStyle = "rgba(255, 215, 0, 0.14)";
    ctx.fillRect(64, 178, 872, 128);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 178, 872, 128);

    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 60px monospace";
    ctx.textAlign = "center";
    ctx.fillText(couponNumber, 500, 262);
    ctx.textAlign = "left";

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "22px sans-serif";
    ctx.fillText(`Participant: ${fullName} (${city})`, 64, 360);
    ctx.fillText(`Draw Date: ${new Date(drawDate).toLocaleDateString()}`, 64, 400);

    const link = document.createElement("a");
    link.download = `${couponNumber}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const whatsappText = encodeURIComponent(
    `I just unlocked my golden SLRJ Digital New Year 2027 Lucky Draw ticket! Coupon: ${couponNumber}. Register free at ${typeof window !== "undefined" ? window.location.origin : "https://slrjdigital.in"}`
  );

  return (
    <div className="space-y-6">
      {/* 3D Flip Holographic Golden Ticket with Perforated Edges */}
      <motion.div
        initial={{ rotateY: 90, opacity: 0, scale: 0.9 }}
        animate={{ rotateY: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border-2 border-yellow-400/75 bg-gradient-to-br from-[#161c48] via-[#0a0f2c] to-[#261646] p-6 sm:p-8 shadow-[0_0_55px_-10px_rgba(255,215,0,0.5)]"
      >
        {/* Holographic shine sweep across ticket */}
        <motion.span
          aria-hidden="true"
          initial={{ x: "-120%" }}
          animate={{ x: "220%" }}
          transition={{ duration: 1.4, delay: 0.4, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-yellow-200/15 to-transparent"
        />

        {/* Perforated ticket notches */}
        <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#0a0f2c] border-r-2 border-yellow-400/60" />
        <div className="absolute -right-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#0a0f2c] border-l-2 border-yellow-400/60" />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-yellow-400/40 pb-4">
          <div className="flex items-center gap-2.5 text-yellow-300 font-mono text-xs tracking-widest uppercase">
            <img src="/slrj-logo.png" alt="SLRJ Digital" className="h-7 w-auto object-contain" />
            <span>GOLDEN TICKET</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-400/20 border border-yellow-400/50 px-3 py-0.5 font-mono text-[11px] text-yellow-200">
            <Sparkles className="h-3 w-3" />
            2027 ENTRY
          </span>
        </div>

        {/* Slot-Tumbler Coupon Number Reveal */}
        <motion.div
          animate={
            isFullyRevealed
              ? {
                  boxShadow: [
                    "0 0 0px rgba(255,215,0,0)",
                    "0 0 36px rgba(255,215,0,0.45)",
                    "0 0 18px rgba(255,215,0,0.22)",
                  ],
                }
              : {}
          }
          transition={{ duration: 0.7 }}
          className="my-6 rounded-2xl border border-yellow-400/45 bg-gradient-to-r from-yellow-400/12 via-yellow-300/20 to-yellow-400/12 p-4 sm:p-5 text-center"
        >
          <div className="flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-widest text-yellow-200/85">
            <span>OFFICIAL COUPON NUMBER</span>
            <AnimatePresence>
              {isFullyRevealed && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-2 py-0.5 text-[10px] font-bold text-emerald-300"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  LOCKED
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
            {couponNumber.split("").map((char, idx) => (
              <SlotChar
                key={`${couponNumber}-${idx}`}
                char={char}
                index={idx}
                isLocked={idx < effectiveRevealedChars}
                tick={tick}
              />
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">PARTICIPANT</span>
            <span className="font-semibold text-white">{fullName}</span>
          </div>
          <div>
            <span className="text-slate-400 block">CITY</span>
            <span className="font-semibold text-white">{city}</span>
          </div>
          <div>
            <span className="text-slate-400 block">CAMPAIGN</span>
            <span className="font-semibold text-yellow-200">{campaignName}</span>
          </div>
          <div>
            <span className="text-slate-400 block">DRAW DATE</span>
            <span className="font-semibold text-white">
              {new Date(drawDate).toLocaleDateString()}
            </span>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2">
        <motion.button
          whileHover={{ y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleDownloadImage}
          className="btn-gold-shine inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-5 text-xs font-bold uppercase tracking-wider"
        >
          <Download className="h-4 w-4" />
          Download Ticket
        </motion.button>
        <motion.a
          whileHover={{ y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-glass inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-5 text-xs font-bold uppercase tracking-wider text-yellow-200"
        >
          <Share2 className="h-4 w-4" />
          Share on WhatsApp
        </motion.a>
      </div>
    </div>
  );
}
