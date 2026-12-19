"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
import { OFFER_CONFIG } from "@/lib/offerConfig";
import { trackEvent } from "@/lib/track";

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

function getMiniCountdown(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
  };
}

export function Footer() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });
  const [registrationClosed, setRegistrationClosed] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const update = () => {
      setCountdown(getMiniCountdown(OFFER_CONFIG.validUntilIso));
      setRegistrationClosed(Date.now() >= new Date(OFFER_CONFIG.registrationEndIso).getTime());
    };
    const initId = setTimeout(update, 0);
    const id = setInterval(update, 15000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const consultationHref = `https://wa.me/${OFFER_CONFIG.whatsappDigits}?text=${encodeURIComponent(
    FOOTER_CONFIG.consultationMessage
  )}`;

  const socialItems = [
    { label: "WhatsApp", href: FOOTER_CONFIG.socialLinks.whatsapp, icon: WhatsAppBrandIcon, isWa: true },
    { label: "Instagram", href: FOOTER_CONFIG.socialLinks.instagram, icon: InstagramBrandIcon, isWa: false },
    { label: "LinkedIn", href: FOOTER_CONFIG.socialLinks.linkedin, icon: LinkedInBrandIcon, isWa: false },
    { label: "YouTube", href: FOOTER_CONFIG.socialLinks.youtube, icon: YouTubeBrandIcon, isWa: false },
  ].filter((item) => item.href && item.href.trim().length > 0);

  return (
    <footer
      aria-label="Site footer"
      className="relative z-10 mt-16 overflow-hidden border-t border-[#FFD700]/25 bg-[#060a18]/80 backdrop-blur-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FFD700] to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 space-y-10">
        {/* Final CTA Band */}
        <section
          aria-label="Claim your golden ticket"
          className="glass-luxury relative overflow-hidden rounded-3xl border border-[#FFD700]/35 px-6 py-7 sm:px-10 sm:py-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5 text-center lg:text-left">
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-bold text-[#FFFDF7]">
                Ready for Your New Business Website?
              </h2>
              <p className="text-sm text-slate-200">
                Register 20–30 Dec 2026 · Draw 31 Dec (evening) · Winners announced{" "}
                <span className="font-semibold text-[#FFD700]">{OFFER_CONFIG.announcementDisplay}</span>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div
                aria-label="Time remaining until offer ends"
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

              {registrationClosed ? (
                <Link
                  href="/results"
                  className="btn-gold-shine inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-widest"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>View Draw Results</span>
                </Link>
              ) : (
                <Link
                  href="/#claim-ticket"
                  className="btn-gold-shine inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-widest"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Claim your golden ticket</span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Main Footer Columns */}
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
              Website Development, Maintenance &amp; Support, UI/UX Design, and AI Solutions for businesses in Andhra Pradesh &amp; Telangana.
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

          {/* Column 2: Offer & Sections */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7] mb-3">
              Explore
            </h3>
            <ul className="space-y-1 text-xs text-slate-200">
              {[
                { label: "What You Get", href: "/#what-you-get" },
                { label: "Services", href: "/#services" },
                { label: "About Us", href: "/#about-us" },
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

          {/* Column 3: Legal */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7] mb-3">
              Legal
            </h3>
            <ul className="space-y-1 text-xs text-slate-200 mb-4">
              {[
                { label: "Terms & Conditions", href: "/terms" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Refund Policy", href: "/refund" },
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
              <span>Free claim · No upfront payment</span>
            </div>
          </div>

          {/* Column 4: Contact Details */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFFDF7]">
              Contact Details
            </h3>
            <ul className="space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#FFD700]" aria-hidden="true" />
                <a
                  href={`https://wa.me/${OFFER_CONFIG.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", "footer_phone", "footer")}
                  className="footer-link py-1"
                >
                  {OFFER_CONFIG.whatsappDisplay}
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
                      onClick={() => {
                        if (s.isWa) trackEvent("whatsapp_click", "footer_social_icon", "footer");
                      }}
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

        {/* Agency Promo Strip */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#FFD700]/25 bg-[#0c142d]/70 px-5 py-4 text-center sm:flex-row sm:text-left">
          <p className="text-xs sm:text-sm text-slate-200">
            Have a question before claiming?{" "}
            <span className="font-semibold text-[#FFD700]">Chat directly with our team</span>
          </p>
          <a
            href={consultationHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click", "footer_talk_to_slrj", "footer")}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#FFD700]/70 bg-[#FFD700]/10 px-5 py-2.5 text-xs font-bold text-[#FFD700] transition-all hover:bg-[#FFD700] hover:text-[#080d1c] hover:shadow-[0_0_22px_rgba(255,215,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp {OFFER_CONFIG.whatsappDisplay}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#FFD700]/20 pt-6 text-xs text-slate-300 sm:flex-row">
          <p>© 2026 {FOOTER_CONFIG.brandName}. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>Andhra Pradesh &amp; Telangana</span>
            {showBackToTop && (
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })}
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
