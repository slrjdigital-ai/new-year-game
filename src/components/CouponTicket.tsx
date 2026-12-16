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
  const scrambled = GLYPHS[(tick * 7 + index * 13) % GLYPHS.length];

  return (
    <motion.span
      initial={false}
      animate={isLocked ? { scale: [1.24, 1], y: [3, 0] } : { scale: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center justify-center font-mono font-extrabold transition-colors duration-200 h-9 w-6 sm:h-11 sm:w-8 rounded-lg text-base sm:text-xl ${
        isLocked
          ? "border border-[#FFD700]/70 bg-gradient-to-b from-[#FFD700]/25 to-[#F5B301]/10 text-gold-shimmer shadow-[0_0_16px_-4px_rgba(255,215,0,0.65)]"
          : "border border-yellow-400/20 bg-black/40 text-yellow-200/70"
      }`}
    >
      {isLocked ? char : scrambled}
    </motion.span>
  );
}

function formatTicketDrawDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(dt);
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
  const [sharing, setSharing] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);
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
    }, 105);

    return () => {
      clearInterval(rollId);
      clearInterval(stepId);
    };
  }, [couponNumber, prefersReducedMotion]);

  const loadLogoImage = (): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = "/slrj-logo.png";
    });

  const buildTicketCanvas = async (): Promise<HTMLCanvasElement | null> => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const logoImg = await loadLogoImage();

    // Midnight navy gradient background
    const grad = ctx.createLinearGradient(0, 0, 1080, 540);
    grad.addColorStop(0, "#080d1c");
    grad.addColorStop(0.5, "#111b3d");
    grad.addColorStop(1, "#080d1c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 540);

    // Subtle gold radial glow
    const glow = ctx.createRadialGradient(540, 270, 40, 540, 270, 460);
    glow.addColorStop(0, "rgba(255, 215, 0, 0.14)");
    glow.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 540);

    // Outer gold border
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 5;
    ctx.strokeRect(22, 22, 1036, 496);

    // Top gold foil header strip
    const headerGrad = ctx.createLinearGradient(22, 22, 1058, 98);
    headerGrad.addColorStop(0, "#FFD700");
    headerGrad.addColorStop(0.5, "#FFF3B0");
    headerGrad.addColorStop(1, "#F5B301");
    ctx.fillStyle = headerGrad;
    ctx.fillRect(22, 22, 1036, 78);

    if (logoImg) {
      // Dark navy pill behind logo so white & purple brand marks stay crisp
      ctx.fillStyle = "#080d1c";
      ctx.beginPath();
      ctx.roundRect(44, 31, 188, 60, 12);
      ctx.fill();
      const aspect = logoImg.width / Math.max(1, logoImg.height);
      const drawH = 44;
      const drawW = Math.min(164, drawH * aspect);
      ctx.drawImage(logoImg, 44 + (188 - drawW) / 2, 39, drawW, drawH);

      ctx.fillStyle = "#080d1c";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("OFFICIAL GOLDEN TICKET", 252, 69);
    } else {
      ctx.fillStyle = "#080d1c";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("SLRJ DIGITAL  •  OFFICIAL GOLDEN TICKET", 56, 69);
    }

    ctx.fillStyle = "#080d1c";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("2027 LUCKY DRAW", 1024, 69);
    ctx.textAlign = "left";

    // Campaign name
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px serif";
    ctx.textAlign = "center";
    ctx.fillText(campaignName.toUpperCase(), 540, 154);

    // Coupon number box
    ctx.fillStyle = "rgba(255, 215, 0, 0.12)";
    ctx.fillRect(80, 186, 920, 148);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(80, 186, 920, 148);

    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 18px monospace";
    ctx.fillText("OFFICIAL COUPON NUMBER", 540, 222);

    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 62px monospace";
    ctx.fillText(couponNumber, 540, 296);
    ctx.textAlign = "left";

    // Dashed divider
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = "rgba(255, 215, 0, 0.4)";
    ctx.beginPath();
    ctx.moveTo(60, 372);
    ctx.lineTo(1020, 372);
    ctx.stroke();
    ctx.setLineDash([]);

    // Participant details
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 16px monospace";
    ctx.fillText("PARTICIPANT", 64, 414);
    ctx.fillText("CITY", 460, 414);
    ctx.fillText("DRAW DATE", 760, 414);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(fullName, 64, 450);
    ctx.fillText(city, 460, 450);
    ctx.fillStyle = "#FFD700";
    ctx.fillText(formatTicketDrawDate(drawDate), 760, 450);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "16px monospace";
    ctx.fillText("slrjdigital.in  •  Verify your coupon anytime at /check-coupon", 64, 496);

    return canvas;
  };

  const triggerDownload = (canvas: HTMLCanvasElement) => {
    const link = document.createElement("a");
    link.download = `${couponNumber}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleDownloadImage = async () => {
    const canvas = await buildTicketCanvas();
    if (canvas) triggerDownload(canvas);
  };

  const handleShareWhatsApp = async () => {
    setSharing(true);
    setShareHint(null);
    const origin = typeof window !== "undefined" ? window.location.origin : "https://slrjdigital.in";
    const shareText = `I just unlocked my golden SLRJ Digital New Year 2027 Lucky Draw ticket! Coupon: ${couponNumber}. Register for free at ${origin}`;

    try {
      const canvas = await buildTicketCanvas();
      if (canvas) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );
        if (blob) {
          const file = new File([blob], `${couponNumber}.png`, { type: "image/png" });
          if (
            typeof navigator !== "undefined" &&
            navigator.canShare &&
            navigator.canShare({ files: [file] })
          ) {
            await navigator.share({
              files: [file],
              title: "My SLRJ Digital 2027 Golden Ticket",
              text: shareText,
            });
            setSharing(false);
            return;
          }
          // Desktop fallback: download ticket image + open WhatsApp with message
          triggerDownload(canvas);
          setShareHint("Ticket image downloaded — attach it in WhatsApp to send!");
        }
      }
      window.open(
        `https://wa.me/?text=${encodeURIComponent(shareText)}`,
        "_blank",
        "noopener,noreferrer"
      );
    } catch {
      // Ignore user-cancelled share sheet
    } finally {
      setSharing(false);
    }
  };

  // Group characters by "-" segments with precomputed offsets so segments like "00001" never split across lines
  const segments = couponNumber.split("-").map((seg, segIdx, arr) => ({
    seg,
    startIdx: arr.slice(0, segIdx).reduce((sum, s) => sum + s.length + 1, 0),
  }));

  return (
    <div className="space-y-5">
      {/* 3D Flip Holographic Golden Ticket with Perforated Edges */}
      <motion.div
        initial={{ rotateY: 90, opacity: 0, scale: 0.92 }}
        animate={{ rotateY: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border-2 border-[#FFD700]/80 bg-gradient-to-br from-[#141d47] via-[#0a0f2c] to-[#1d143e] shadow-[0_0_55px_-10px_rgba(255,215,0,0.5)]"
      >
        {/* Holographic shine sweep across ticket */}
        <motion.span
          aria-hidden="true"
          initial={{ x: "-120%" }}
          animate={{ x: "220%" }}
          transition={{ duration: 1.4, delay: 0.4, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-y-0 z-10 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-yellow-200/15 to-transparent"
        />

        {/* Gold Foil Top Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#FFD700] via-[#FFF3B0] to-[#F5B301] px-4 py-2.5 sm:px-5 text-[#080d1c]">
          <div className="flex items-center gap-3 font-mono text-xs font-extrabold tracking-widest uppercase">
            <span className="inline-flex items-center rounded-xl bg-[#080d1c] px-2.5 py-1 shadow-sm ring-1 ring-[#080d1c]/20">
              <img src="/slrj-logo.png" alt="SLRJ Digital" className="h-7 w-auto object-contain" />
            </span>
            <span>GOLDEN TICKET</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#080d1c]/15 border border-[#080d1c]/25 px-3 py-0.5 font-mono text-[11px] font-bold text-[#080d1c]">
            <Sparkles className="h-3 w-3" />
            2027 ENTRY
          </span>
        </div>

        <div className="relative p-5 sm:p-7">
          {/* Perforated ticket notches */}
          <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#080d1c] border-r-2 border-[#FFD700]/70" />
          <div className="absolute -right-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#080d1c] border-l-2 border-[#FFD700]/70" />

          {/* Slot-Tumbler Coupon Number Reveal */}
          <motion.div
            animate={
              isFullyRevealed
                ? {
                    boxShadow: [
                      "0 0 0px rgba(255,215,0,0)",
                      "0 0 36px rgba(255,215,0,0.4)",
                      "0 0 18px rgba(255,215,0,0.2)",
                    ],
                  }
                : {}
            }
            transition={{ duration: 0.7 }}
            className="rounded-2xl border border-[#FFD700]/45 bg-gradient-to-r from-[#FFD700]/10 via-[#FFD700]/18 to-[#FFD700]/10 px-3 py-4 sm:p-5 text-center"
          >
            <div className="flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-widest text-yellow-200/90">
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

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
              {segments.map(({ seg, startIdx }, segIdx) => (
                <div key={`${seg}-${segIdx}`} className="inline-flex flex-nowrap items-center gap-1">
                  {seg.split("").map((ch, chIdx) => (
                    <SlotChar
                      key={`${couponNumber}-${startIdx + chIdx}`}
                      char={ch}
                      index={startIdx + chIdx}
                      isLocked={startIdx + chIdx < effectiveRevealedChars}
                      tick={tick}
                    />
                  ))}
                  {segIdx < segments.length - 1 && (
                    <span className="px-0.5 font-mono text-lg sm:text-xl font-bold text-[#FFD700]/75">
                      -
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Dashed stub divider */}
          <div className="my-5 border-t border-dashed border-[#FFD700]/30" />

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="font-mono text-[10px] tracking-wider text-slate-400 block">PARTICIPANT</span>
              <span className="font-semibold text-white text-sm">{fullName}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] tracking-wider text-slate-400 block">CITY</span>
              <span className="font-semibold text-white text-sm">{city}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] tracking-wider text-slate-400 block">CAMPAIGN</span>
              <span className="font-semibold text-[#FFD700]">{campaignName}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] tracking-wider text-slate-400 block">DRAW DATE</span>
              <span className="font-semibold text-white">{formatTicketDrawDate(drawDate)}</span>
            </div>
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
        <motion.button
          whileHover={{ y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleShareWhatsApp}
          disabled={sharing}
          className="btn-glass inline-flex items-center justify-center gap-2 rounded-xl border border-[#FFD700]/40 py-3.5 px-5 text-xs font-bold uppercase tracking-wider text-[#FFD700] hover:bg-[#FFD700]/10"
        >
          <Share2 className="h-4 w-4" />
          {sharing ? "Preparing Ticket Image..." : "Share on WhatsApp"}
        </motion.button>
      </div>

      {shareHint && (
        <p className="text-center font-mono text-[11px] text-[#FFD700]">{shareHint}</p>
      )}
    </div>
  );
}
