"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FOOTER_CONFIG } from "@/lib/footerConfig";

const DEFAULT_DRAW_DATE = "2026-12-31T18:30:00.000Z";

function formatDrawDateIst(isoDate: string): string {
  const dt = new Date(isoDate);
  const datePart = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(dt);
  const timePart = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })
    .format(dt)
    .toUpperCase();
  return `${datePart} at ${timePart} IST`;
}

function getMiniCountdown(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
  };
}

function WhatsAppBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.01-2.42c.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.64-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}

function InstagramBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.95 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
    </svg>
  );
}

function LinkedInBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68zm1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function YouTubeBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
    </svg>
  );
}

const SPARKLE_POSITIONS = [
  { left: "12%", top: "14%", delay: "0s" },
  { left: "28%", top: "62%", delay: "1.1s" },
  { left: "54%", top: "24%", delay: "2.2s" },
  { left: "76%", top: "68%", delay: "0.7s" },
  { left: "89%", top: "18%", delay: "1.7s" },
];

export function Footer() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [drawDate, setDrawDate] = useState(DEFAULT_DRAW_DATE);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });
  const [showBackToTop, setShowBackToTop] = useState(false);

  const hideCtaBand = pathname === "/register" || pathname?.startsWith("/register");

  useEffect(() => {
    let active = true;
    fetch("/api/campaign")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.campaign?.drawDate) {
          setDrawDate(d.campaign.drawDate);
          setCountdown(getMiniCountdown(d.campaign.drawDate));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const update = () => setCountdown(getMiniCountdown(drawDate));
    const initId = setTimeout(update, 0);
    const id = setInterval(update, 15000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, [drawDate]);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const formattedDrawDate = formatDrawDateIst(drawDate);
  const consultationHref = `https://wa.me/${FOOTER_CONFIG.whatsappDigits}?text=${encodeURIComponent(
    FOOTER_CONFIG.consultationMessage
  )}`;

  const socialItems = [
    {
      label: "WhatsApp",
      href: FOOTER_CONFIG.socialLinks.whatsapp,
      icon: WhatsAppBrandIcon,
    },
    {
      label: "Instagram",
      href: FOOTER_CONFIG.socialLinks.instagram,
      icon: InstagramBrandIcon,
    },
    {
      label: "LinkedIn",
      href: FOOTER_CONFIG.socialLinks.linkedin,
      icon: LinkedInBrandIcon,
    },
    {
      label: "YouTube",
      href: FOOTER_CONFIG.socialLinks.youtube,
      icon: YouTubeBrandIcon,
    },
  ].filter((item) => Boolean(item.href && item.href.trim().length > 0));

  return (
    <footer className="relative z-10 mt-10 bg-gradient-to-b from-transparent via-[#080d1c]/95 to-[#060a17] pt-6">
      {/* 1. TOP EDGE: Tiny sparkles + thin animated gold gradient line */}
      <div aria-hidden="true" className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="pointer-events-none flex items-center justify-around pb-1.5 opacity-80">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 0.9}s` }}
              className={`h-1.5 w-1.5 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700] ${
                prefersReducedMotion ? "opacity-50" : "footer-sparkle-drift"
              }`}
            />
          ))}
        </div>
        <div className="footer-gold-line h-[2px] w-full rounded-full" />
      </div>

      {/* Subtle drifting gold sparkle background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SPARKLE_POSITIONS.map((s, idx) => (
          <span
            key={idx}
            style={{ left: s.left, top: s.top, animationDelay: s.delay }}
            className={`absolute h-1 w-1 rounded-full bg-[#FFD700]/70 shadow-[0_0_10px_rgba(255,215,0,0.65)] ${
              prefersReducedMotion ? "opacity-20" : "footer-sparkle-drift"
            }`}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
        {/* 2. FINAL CALL-TO-ACTION BAND (hidden on /register) */}
        {!hideCtaBand && (
          <section
            aria-label="Final Lucky Draw Call to Action"
            className="relative overflow-hidden rounded-3xl border border-[#FFD700]/40 bg-[#0c142d]/85 p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_50px_-14px_rgba(255,215,0,0.32)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#FFD700]/70 to-transparent"
            />
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5 text-center lg:text-left">
                <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-bold text-[#FFFDF7]">
                  Your Lucky Coupon Is Waiting
                </h2>
                <p className="text-sm text-slate-200">
                  Registration is free. Draw on{" "}
                  <span className="font-semibold text-[#FFD700]">{formattedDrawDate}</span>.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {/* Compact live mini countdown */}
                <div
                  aria-label="Time remaining until draw"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#FFD700]/30 bg-[#080d1c]/80 px-3.5 py-2"
                >
                  {[
                    { label: "D", val: countdown.days },
                    { label: "H", val: countdown.hours },
                    { label: "M", val: countdown.minutes },
                  ].map((unit, idx) => (
                    <div key={unit.label} className="flex items-center gap-2">
                      <div className="text-center">
                        <span className="font-mono text-base font-bold text-[#FFD700]">
                          {String(unit.val).padStart(2, "0")}
                        </span>
                        <span className="ml-0.5 font-mono text-[10px] text-slate-300">
                          {unit.label}
                        </span>
                      </div>
                      {idx < 2 && <span className="text-[#FFD700]/50 font-mono">:</span>}
                    </div>
                  ))}
                </div>

                <Link
                  href="/#register"
                  className="btn-gold-shine inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-widest"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Register Now - Free</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* 3. MAIN FOOTER (4 columns on desktop, stacked on mobile) */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 text-sm text-slate-200">
          {/* Column 1: Brand & Services */}
          <div className="space-y-3">
            <img
              src="/slrj-logo.png"
              alt={FOOTER_CONFIG.brandName}
              className="h-14 w-auto object-contain brightness-110 drop-shadow-[0_0_16px_rgba(255,215,0,0.28)]"
            />
            <p className="font-mono text-xs font-semibold tracking-wider text-[#FFD700]">
              {FOOTER_CONFIG.tagline}
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              Website Development, Website Maintenance and Support, UI/UX Design, and AI Solutions.
            </p>
            <a
              href={FOOTER_CONFIG.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link min-h-[40px] gap-1.5 font-mono text-xs font-semibold text-[#FFD700]"
            >
              <span>{FOOTER_CONFIG.websiteLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Column 2: Campaign */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7] mb-3">
              Campaign
            </h3>
            <ul className="space-y-1 text-xs text-slate-200">
              {[
                { label: "Register for Lucky Draw", href: "/#register" },
                { label: "Check My Coupon", href: "/check-coupon" },
                { label: "Draw Results", href: "/results" },
                { label: "How It Works", href: "/#how-it-works" },
                { label: "FAQ", href: "/#faq" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="footer-link min-h-[38px] py-1">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Legal and Trust */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7] mb-3">
              Legal and Trust
            </h3>
            <ul className="space-y-1 text-xs text-slate-200 mb-4">
              {[
                { label: "Contest Rules", href: "/privacy" },
                { label: "Terms and Conditions", href: "/privacy" },
                { label: "Privacy Policy", href: "/privacy" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="footer-link min-h-[38px] py-1">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#FFD700]/35 bg-[#FFD700]/10 px-3 py-2 text-[11px] font-medium text-[#FFFDF7]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FFD700]" aria-hidden="true" />
              <span>Winners picked by secure random draw</span>
            </div>
          </div>

          {/* Column 4: Connect */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7]">
              Connect
            </h3>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#FFD700]" aria-hidden="true" />
                <a
                  href={`https://wa.me/${FOOTER_CONFIG.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link py-1"
                >
                  {FOOTER_CONFIG.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#FFD700]" aria-hidden="true" />
                <a href={`mailto:${FOOTER_CONFIG.email}`} className="footer-link py-1">
                  {FOOTER_CONFIG.email}
                </a>
              </li>
              <li className="flex items-start gap-2 text-slate-300">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD700]" aria-hidden="true" />
                <span>{FOOTER_CONFIG.location}</span>
              </li>
            </ul>

            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {socialItems.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`SLRJ Digital on ${s.label}`}
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border border-[#FFD700]/45 bg-[#FFD700]/5 text-[#FFD700] transition-all duration-200 hover:border-[#FFD700] hover:bg-[#FFD700]/15 hover:shadow-[0_0_20px_rgba(255,215,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] ${
                        prefersReducedMotion ? "" : "hover:-translate-y-1.5"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 4. AGENCY PROMO STRIP */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#FFD700]/25 bg-[#0c142d]/70 px-5 py-4 text-center sm:flex-row sm:text-left">
          <p className="text-xs sm:text-sm text-slate-200">
            Need a website, UI/UX design or AI solution for your business?{" "}
            <span className="font-semibold text-[#FFD700]">Get a free consultation</span>
          </p>
          <a
            href={consultationHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#FFD700]/70 bg-[#FFD700]/10 px-5 py-2.5 text-xs font-bold text-[#FFD700] transition-all hover:bg-[#FFD700] hover:text-[#080d1c] hover:shadow-[0_0_22px_rgba(255,215,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Talk to SLRJ Digital</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* 5. BOTTOM BAR */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#FFD700]/20 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>© 2027 {FOOTER_CONFIG.brandName}. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>Made with love in India</span>
            {showBackToTop && (
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#FFD700]/60 bg-gradient-to-br from-[#FFD700] to-[#F5B301] text-[#080d1c] shadow-[0_0_18px_rgba(255,215,0,0.45)] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d1c] ${
                  prefersReducedMotion ? "" : "hover:-translate-y-1 hover:scale-105"
                }`}
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
