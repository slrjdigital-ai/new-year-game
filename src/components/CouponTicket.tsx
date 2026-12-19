"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { CheckCircle2, Download, MessageCircle, Share2, Sparkles } from "lucide-react";
import { OFFER_CONFIG } from "@/lib/offerConfig";
import { trackEvent } from "@/lib/track";

export function CouponTicket({
  offerCode,
  fullName,
  businessType,
  city,
}: {
  offerCode: string;
  fullName: string;
  businessType: string;
  city: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [flipped, setFlipped] = useState(prefersReducedMotion);
  const [sharing, setSharing] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const flipTimer = setTimeout(() => {
      setFlipped(true);
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      confetti({
        particleCount: isMobile ? 45 : 90,
        spread: isMobile ? 60 : 80,
        origin: { y: 0.55 },
        colors: ["#FFD700", "#F5B301", "#FFFFFF", "#C084FC", "#F472B6"],
      });
    }, 120);

    return () => clearTimeout(flipTimer);
  }, [offerCode, prefersReducedMotion]);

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
    canvas.width = 1200;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const bg = ctx.createLinearGradient(0, 0, 1200, 640);
    bg.addColorStop(0, "#080d1c");
    bg.addColorStop(0.55, "#011842");
    bg.addColorStop(1, "#3f0250");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 640);

    const gold = ctx.createLinearGradient(0, 0, 1200, 0);
    gold.addColorStop(0, "#FFD700");
    gold.addColorStop(0.5, "#FFF2A6");
    gold.addColorStop(1, "#F5B301");
    ctx.strokeStyle = gold;
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 1152, 592);

    ctx.strokeStyle = "rgba(255, 215, 0, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.strokeRect(44, 44, 1112, 552);
    ctx.setLineDash([]);

    const logo = await loadLogoImage();
    if (logo) {
      const targetH = 82;
      const targetW = (logo.width / Math.max(1, logo.height)) * targetH;
      ctx.drawImage(logo, 76, 66, targetW, targetH);
    } else {
      ctx.fillStyle = "#FFD700";
      ctx.font = "bold 36px Georgia, serif";
      ctx.fillText("SLRJ DIGITAL", 80, 112);
    }

    ctx.fillStyle = "#F5F6FA";
    ctx.font = "bold 20px monospace";
    ctx.fillText("NEW YEAR 2027 GOLDEN TICKET", 78, 186);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 38px Georgia, serif";
    ctx.fillText("SLRJ Digital — Official Registration Ticket", 78, 238);

    ctx.fillStyle = "rgba(255, 215, 0, 0.14)";
    ctx.fillRect(78, 272, 1044, 148);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 3;
    ctx.strokeRect(78, 272, 1044, 148);

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "bold 18px monospace";
    ctx.fillText("YOUR UNIQUE TICKET NUMBER", 110, 312);

    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 62px monospace";
    ctx.fillText(offerCode, 110, 386);

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "23px sans-serif";
    ctx.fillText(`Business: ${fullName} · ${businessType} (${city})`, 78, 474);
    ctx.fillText(
      `Draw: 31 Dec 2026 (Evening) · Winners Announced: 1 Jan 2027, 10:40 AM IST`,
      78,
      514
    );

    ctx.fillStyle = "#94A3B8";
    ctx.font = "18px monospace";
    ctx.fillText(`WhatsApp: ${OFFER_CONFIG.whatsappDisplay} · offer.slrjdigital.in`, 78, 560);

    return canvas;
  };

  const handleDownloadImage = async () => {
    const canvas = await buildTicketCanvas();
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${offerCode}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleShareWhatsApp = async () => {
    trackEvent("whatsapp_click", offerCode, "ticket_share");
    setSharing(true);
    setShareHint(null);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://offer.slrjdigital.in";
    const referralUrl = `${origin}/?ref=${encodeURIComponent(offerCode)}`;
    const shareText = `I just received my SLRJ Digital New Year 2027 Golden Ticket! Unique Ticket Number: ${offerCode}. Register free using my link: ${referralUrl}`;

    try {
      const canvas = await buildTicketCanvas();
      if (canvas) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );
        if (blob) {
          const file = new File([blob], `${offerCode}.png`, { type: "image/png" });
          if (
            typeof navigator !== "undefined" &&
            navigator.canShare &&
            navigator.canShare({ files: [file] })
          ) {
            await navigator.share({
              title: `SLRJ Digital Enquiry Ticket ${offerCode}`,
              text: shareText,
              files: [file],
            });
            setSharing(false);
            return;
          }
        }
      }
    } catch {
      // fallback to WhatsApp link below
    }

    const msg = encodeURIComponent(shareText);
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
    setShareHint("WhatsApp opened with your ticket number!");
    setSharing(false);
  };

  const directConsultHref = `https://wa.me/${OFFER_CONFIG.whatsappDigits}?text=${encodeURIComponent(
    `Hi SLRJ Digital! I just registered for the New Year 2027 offer.\nTicket Number: ${offerCode}\nName: ${fullName}\nBusiness: ${businessType}\nCity: ${city}`
  )}`;

  return (
    <div style={{ perspective: "1200px" }} className="w-full">
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1, rotateY: 0 } : { opacity: 0.4, rotateY: 90, scale: 0.94 }}
        animate={
          flipped
            ? { opacity: 1, rotateY: 0, scale: 1 }
            : { opacity: 0.7, rotateY: 90, scale: 0.94 }
        }
        transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[#FFD700]/80 bg-gradient-to-br from-[#0d1736] via-[#011842] to-[#3f0250] p-6 sm:p-8 shadow-[0_0_70px_-10px_rgba(255,215,0,0.45)]"
      >
        <div className="relative z-10 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-yellow-400/25 pb-4">
            <div className="flex items-center gap-3">
              <img
                src="/slrj-logo.png"
                alt="SLRJ Digital"
                className="h-10 sm:h-11 w-auto object-contain"
              />
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-widest text-yellow-300 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>GOLDEN TICKET UNLOCKED</span>
                </div>
                <h3 className="font-[family-name:var(--font-playfair)] text-xl sm:text-2xl font-bold text-white">
                  Registration Confirmed
                </h3>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              REGISTERED
            </span>
          </div>

          {/* Unique Ticket Number Box */}
          <div className="rounded-2xl border border-yellow-400/60 bg-black/45 p-5 sm:p-6 text-center shadow-inner">
            <div className="font-mono text-[11px] tracking-[0.25em] text-yellow-200/80 uppercase mb-2">
              YOUR UNIQUE TICKET NUMBER
            </div>
            <div className="font-mono text-2xl sm:text-4xl font-extrabold tracking-widest text-gold-shimmer">
              {offerCode}
            </div>
            <p className="mt-2 text-xs text-slate-300">
              3 random ticket numbers will be drawn on 31 Dec 2026 (evening) for 1st, 2nd &amp; 3rd places. Winners announced 1 Jan 2027 at 10:40 AM IST.
            </p>
          </div>

          {/* Visitor Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
              <div className="text-slate-400 text-[10px]">NAME</div>
              <div className="text-white font-semibold mt-0.5 truncate">{fullName}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
              <div className="text-slate-400 text-[10px]">BUSINESS TYPE</div>
              <div className="text-white font-semibold mt-0.5 truncate">{businessType}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
              <div className="text-slate-400 text-[10px]">CITY</div>
              <div className="text-white font-semibold mt-0.5 truncate">{city}</div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-1">
            <a
              href={directConsultHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_click", "ticket_book_consultation", "coupon_ticket")}
              className="btn-gold-shine inline-flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-bold uppercase tracking-wider"
            >
              <MessageCircle className="h-4 w-4" />
              Book Free Consultation on WhatsApp ({OFFER_CONFIG.whatsappDisplay})
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadImage}
                className="btn-glass inline-flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold uppercase tracking-wider"
              >
                <Download className="h-4 w-4 text-yellow-300" />
                Download Ticket (PNG)
              </button>

              <button
                type="button"
                disabled={sharing}
                onClick={handleShareWhatsApp}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 py-3 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30 transition disabled:opacity-60"
              >
                <Share2 className="h-4 w-4" />
                {sharing ? "Preparing..." : "Share on WhatsApp"}
              </button>
            </div>
          </div>

          {shareHint && (
            <p className="text-center text-xs text-emerald-200 font-medium">{shareHint}</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
