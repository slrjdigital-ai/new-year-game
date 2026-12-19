"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Code2,
  Gift,
  Loader2,
  MapPin,
  MessageCircle,
  Palette,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { FireworksCanvas } from "@/components/FireworksCanvas";
import { CountdownTimer } from "@/components/CountdownTimer";
import { CouponTicket } from "@/components/CouponTicket";
import { GoldenTicketFaq } from "@/components/GoldenTicketFaq";
import { Footer } from "@/components/Footer";
import { OFFER_CONFIG } from "@/lib/offerConfig";
import { trackEvent } from "@/lib/track";

interface ClaimedTicket {
  playerId: string;
  fullName: string;
  businessType: string;
  city: string;
  offerCode: string;
}

const SERVICES = [
  {
    title: "Website Development",
    desc: "Fast, mobile-first business websites built to bring real WhatsApp and form enquiries from your local customers.",
    icon: Code2,
  },
  {
    title: "Maintenance and Support",
    desc: "Regular updates, speed checks, backups, and quick fixes so your website stays secure and running smoothly.",
    icon: Wrench,
  },
  {
    title: "UI/UX Design",
    desc: "Clean, easy-to-use interfaces that look trustworthy on both budget smartphones and desktop screens.",
    icon: Palette,
  },
  {
    title: "AI Solutions",
    desc: "Practical AI chat assistants and workflow automation tailored to answer customer questions and save your team time.",
    icon: Bot,
  },
];

type CaptchaOp = "add" | "sub" | "mul_add" | "mul_sub";

interface CaptchaChallenge {
  a: number;
  b: number;
  c: number;
  op: CaptchaOp;
  prompt: string;
  expected: number;
  answer: string;
}

function generateHardCaptcha(): CaptchaChallenge {
  const mode = Math.floor(Math.random() * 4);
  if (mode === 0) {
    const a = Math.floor(Math.random() * 35) + 15; // 15..49
    const b = Math.floor(Math.random() * 26) + 14; // 14..39
    return { a, b, c: 0, op: "add", prompt: `${a} + ${b}`, expected: a + b, answer: "" };
  }
  if (mode === 1) {
    const a = Math.floor(Math.random() * 45) + 45; // 45..89
    const b = Math.floor(Math.random() * 23) + 16; // 16..38
    return { a, b, c: 0, op: "sub", prompt: `${a} − ${b}`, expected: a - b, answer: "" };
  }
  if (mode === 2) {
    const a = Math.floor(Math.random() * 8) + 5; // 5..12
    const b = Math.floor(Math.random() * 7) + 3; // 3..9
    const c = Math.floor(Math.random() * 15) + 5; // 5..19
    return { a, b, c, op: "mul_add", prompt: `${a} × ${b} + ${c}`, expected: a * b + c, answer: "" };
  }
  const a = Math.floor(Math.random() * 8) + 5; // 5..12
  const b = Math.floor(Math.random() * 6) + 4; // 4..9
  const c = Math.floor(Math.random() * 12) + 3; // 3..14
  return { a, b, c, op: "mul_sub", prompt: `${a} × ${b} − ${c}`, expected: a * b - c, answer: "" };
}

export default function HomePage() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    businessName: "",
    businessType: "",
    city: "",
    acceptedTerms: false,
    websiteHoneypot: "",
  });
  const [captcha, setCaptcha] = useState<CaptchaChallenge>({
    a: 8,
    b: 7,
    c: 9,
    op: "mul_add",
    prompt: "8 × 7 + 9",
    expected: 65,
    answer: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimed, setClaimed] = useState<ClaimedTicket | null>(null);
  const [referredBy, setReferredBy] = useState("");
  const [registrationClosed, setRegistrationClosed] = useState(false);

  useEffect(() => {
    setCaptcha(generateHardCaptcha());
    const checkClosed = () =>
      setRegistrationClosed(Date.now() >= new Date(OFFER_CONFIG.registrationEndIso).getTime());
    checkClosed();
    const timer = setInterval(checkClosed, 60000);
    try {
      const params = new URLSearchParams(window.location.search);
      const urlRef = (params.get("ref") || "").trim().toUpperCase();
      if (/^SLRJ-2027-\d+$/.test(urlRef)) {
        localStorage.setItem("slrj_ref", urlRef);
        setReferredBy(urlRef);
      } else {
        const savedRef = (localStorage.getItem("slrj_ref") || "").trim().toUpperCase();
        if (/^SLRJ-2027-\d+$/.test(savedRef)) {
          setReferredBy(savedRef);
        }
      }
    } catch {
      // ignore storage errors
    }
    return () => clearInterval(timer);
  }, []);

  const isCaptchaCorrect =
    captcha.answer.trim() !== "" && Number(captcha.answer) === captcha.expected;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.acceptedTerms) {
      setError("Please tick the box to agree to our Terms and Privacy Policy.");
      return;
    }
    if (!isCaptchaCorrect) {
      setError("Please enter the correct answer for the Security Check.");
      return;
    }
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          captchaA: captcha.a,
          captchaB: captcha.b,
          captchaC: captcha.c,
          captchaOp: captcha.op,
          captchaAnswer: Number(captcha.answer),
          referredBy,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Could not claim your ticket. Please check your details.");
        return;
      }

      trackEvent("form_submit", form.businessType.trim(), form.city.trim());
      setClaimed({
        playerId: json.playerId,
        fullName: json.fullName,
        businessType: json.businessType,
        city: json.city,
        offerCode: json.offerCode,
      });
    } catch {
      setError("Network error. Please try again or message us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const scrollMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  const inputClass =
    "w-full rounded-xl border border-yellow-400/20 bg-[#070b22]/85 px-4 py-3 text-base sm:text-sm text-white placeholder-slate-500 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 focus:outline-none transition";

  return (
    <div className="relative min-h-screen flex flex-col">
      <main className="relative z-10 flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative flex flex-col justify-between px-4 pt-3 pb-8 sm:px-6 overflow-hidden">
          <div className="pointer-events-none absolute inset-0 z-0 opacity-80">
            <FireworksCanvas />
          </div>

          <Navbar />

          <div className="relative z-10 mx-auto max-w-4xl text-center flex flex-col items-center pt-5 pb-4 sm:pt-7 sm:pb-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-yellow-400/40 bg-[#0d1736]/85 px-4 py-1.5 text-[11px] font-mono tracking-[0.16em] text-yellow-200 mb-4 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
              <span>NEW YEAR 2027 OFFER · ANDHRA PRADESH &amp; TELANGANA</span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="font-[family-name:var(--font-playfair)] text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-gold-shimmer drop-shadow-[0_6px_30px_rgba(255,215,0,0.2)]"
            >
              New Year. New Website. New Customers.
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-4 max-w-2xl text-sm sm:text-base text-slate-200 leading-relaxed"
            >
              Register for free to receive your unique golden ticket number and stand a chance to win up to{" "}
              <strong className="text-yellow-300">50% off website development + free maintenance</strong> for your business.
            </motion.p>

            {/* Clean Structured Schedule Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-emerald-200 shadow-[0_0_18px_-6px_rgba(16,185,129,0.5)]">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Registration: 20–30 Dec 2026</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/55 bg-purple-500/20 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-purple-200 shadow-[0_0_18px_-6px_rgba(166,61,255,0.5)]">
                <Sparkles className="h-3 w-3 text-yellow-300" />
                <span>Lucky Draw: 31 Dec 2026 (Evening)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/55 bg-yellow-400/15 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-yellow-200 shadow-[0_0_18px_-6px_rgba(255,215,0,0.45)]">
                <Calendar className="h-3 w-3 text-yellow-300" />
                <span>Winners: 1 Jan 2027, 10:40 AM IST</span>
              </span>
            </div>

            {/* 2. COUNTDOWN TO WINNERS ANNOUNCEMENT (Visible in Hero) */}
            <div id="countdown" className="mt-5 w-full max-w-lg">
              <div className="glass-luxury rounded-3xl border border-yellow-400/35 px-4 py-4 sm:px-6 sm:py-5 text-center shadow-[0_18px_45px_-16px_rgba(0,0,0,0.8)]">
                <div className="flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-yellow-300 mb-2.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>COUNTDOWN TO WINNERS ANNOUNCEMENT</span>
                </div>
                <CountdownTimer targetDate={OFFER_CONFIG.validUntilIso} />
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
              {registrationClosed ? (
                <Link
                  href="/results"
                  className="btn-gold-shine inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-8 py-4 text-xs font-bold uppercase tracking-widest"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Check Draw Results</span>
                </Link>
              ) : (
                <a
                  href="#claim-ticket"
                  className="btn-gold-shine inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-8 py-4 text-xs font-bold uppercase tracking-widest"
                >
                  <Ticket className="h-4 w-4" />
                  <span>Claim your golden ticket</span>
                  <ArrowDown className="h-4 w-4" />
                </a>
              )}

              <a
                href={`https://wa.me/${OFFER_CONFIG.whatsappDigits}?text=${encodeURIComponent(
                  "Hi SLRJ Digital! I want to know more about the New Year 2027 launch offers."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", "hero_whatsapp", "hero")}
                className="btn-glass inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-7 py-4 text-xs font-bold uppercase tracking-wider"
              >
                <MessageCircle className="h-4 w-4 text-emerald-300" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </section>

        {/* 3. WHAT YOU GET */}
        <section id="what-you-get" className="mx-auto max-w-5xl px-4 py-12 sm:py-16 sm:px-6 space-y-8">
          <motion.div {...scrollMotion} className="text-center space-y-2">
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">
              NEW YEAR LAUNCH OFFERS
            </span>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              What You Get
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
              Register between <strong className="text-white">{OFFER_CONFIG.registrationWindowDisplay}</strong> to receive a ticket with a unique number. On{" "}
              <strong className="text-white">{OFFER_CONFIG.drawDateDisplay}</strong>, 3 random tickets are drawn for 1st, 2nd &amp; 3rd places; winners are announced on{" "}
              <strong className="text-yellow-300">{OFFER_CONFIG.announcementDisplay}</strong>.
            </p>
          </motion.div>

          {/* Three Gold, Silver, Bronze Cards */}
          <div className="grid gap-5 md:grid-cols-3">
            {OFFER_CONFIG.tiers.map((tier) => {
              const styleMap = {
                gold: {
                  border: "border-[#FFD700]/65 shadow-[0_0_36px_-12px_rgba(255,215,0,0.45)]",
                  badge: "bg-[#FFD700]/20 text-[#FFD700] border-[#FFD700]/50",
                  title: "text-gold-shimmer",
                },
                silver: {
                  border: "border-slate-300/45 shadow-[0_0_28px_-14px_rgba(226,232,240,0.3)]",
                  badge: "bg-slate-300/15 text-slate-200 border-slate-300/40",
                  title: "text-slate-100",
                },
                bronze: {
                  border: "border-amber-500/45 shadow-[0_0_28px_-14px_rgba(245,158,11,0.3)]",
                  badge: "bg-amber-500/15 text-amber-300 border-amber-400/40",
                  title: "text-amber-200",
                },
              }[tier.id];

              return (
                <motion.div
                  key={tier.id}
                  {...scrollMotion}
                  className={`glass-luxury relative rounded-3xl border p-6 flex flex-col justify-between gap-4 ${styleMap.border}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${styleMap.badge}`}
                      >
                        {tier.rankLabel}
                      </span>
                      {tier.claimed ? (
                        <span className="inline-flex items-center rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                          Claimed
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                          Available
                        </span>
                      )}
                    </div>

                    <h3 className={`font-[family-name:var(--font-playfair)] text-2xl font-bold ${styleMap.title}`}>
                      {tier.name}
                    </h3>
                    <p className="text-sm sm:text-base font-semibold text-white">
                      {tier.headline}
                    </p>
                    <p className="text-xs sm:text-sm text-yellow-200/90 font-medium">
                      {tier.maintenance}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <p className="text-center text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Base price starts at <strong className="text-white">₹{OFFER_CONFIG.startingPriceInr}</strong>. Domain, hosting and paid software licences are extra.{" "}
            <strong className="text-yellow-200">
              After winners are announced on {OFFER_CONFIG.announcementDisplay}, the SLRJ Digital team will call &amp; email them — if interested, we collaborate on their business website.
            </strong>
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              {...scrollMotion}
              className="glass-luxury rounded-3xl border border-emerald-400/35 p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                  What Is Included
                </h3>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-200">
                {OFFER_CONFIG.included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              {...scrollMotion}
              className="glass-luxury rounded-3xl border border-amber-400/30 p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/40">
                  <XCircle className="h-5 w-5" />
                </span>
                <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                  What Is Excluded
                </h3>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                {OFFER_CONFIG.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-300 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* 4. SERVICES */}
        <section id="services" className="mx-auto max-w-6xl px-4 py-12 sm:py-16 sm:px-6">
          <motion.div {...scrollMotion} className="text-center mb-10 space-y-2">
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">
              OUR SERVICES
            </span>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              How We Help Your Business Grow
            </h2>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  {...scrollMotion}
                  className="glass-luxury rounded-3xl border border-yellow-400/20 p-6 flex flex-col gap-3 hover:border-yellow-400/50 transition-colors"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-yellow-400/35 bg-yellow-400/10 text-yellow-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-lg font-bold text-white">
                    {service.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {service.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 5. ABOUT US */}
        <section id="about-us" className="mx-auto max-w-5xl px-4 py-12 sm:py-16 sm:px-6">
          <motion.div
            {...scrollMotion}
            className="glass-luxury relative overflow-hidden rounded-3xl border border-yellow-400/35 p-7 sm:p-11 shadow-[0_24px_65px_-18px_rgba(0,0,0,0.88),0_0_45px_-20px_rgba(166,61,255,0.28)]"
          >
            {/* Top gold hairline & subtle ambient glows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FFD700]/80 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-purple-500/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-yellow-400/10 blur-3xl"
            />

            <div className="relative z-10 text-center space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/45 bg-purple-500/15 px-3.5 py-1 font-mono text-[11px] text-purple-200 uppercase tracking-widest">
                <Users className="h-3.5 w-3.5 text-yellow-300" />
                <span>About Us</span>
              </div>

              <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-5xl font-bold text-gold-shimmer">
                Learn. Build. Grow.
              </h2>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto">
                SLRJ Digital is a young digital agency founded by{" "}
                <strong className="text-white">Kouluri Shahid</strong>. Our team of five helps businesses across Andhra Pradesh and Telangana get online with websites, UI/UX design, AI solutions and ongoing support. We&apos;re new, so every project gets our full attention, and you talk directly with the people building it.
              </p>

              {/* 3 Grounded Highlight Pillars */}
              <div className="pt-4 grid gap-3 sm:grid-cols-3 text-left">
                {[
                  {
                    icon: Users,
                    title: "Team of 5",
                    desc: "Talk directly with the people building your website.",
                  },
                  {
                    icon: MapPin,
                    title: "AP & Telangana",
                    desc: "Focused on helping local businesses grow online.",
                  },
                  {
                    icon: Sparkles,
                    title: "Full Attention",
                    desc: "Dedicated care and support on every project.",
                  },
                ].map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-2xl border border-yellow-400/20 bg-black/30 px-4 py-3.5 flex items-start gap-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-yellow-400/35 bg-yellow-400/10 text-yellow-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-sm text-white">{pillar.title}</div>
                        <div className="text-xs text-slate-300 mt-0.5 leading-snug">
                          {pillar.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-12 sm:py-16 sm:px-6">
          <motion.div {...scrollMotion} className="text-center mb-10 space-y-2">
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">
              HOW IT WORKS
            </span>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              Four Simple Steps
            </h2>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Register (20–30 Dec)",
                desc: "Register for free between 20-12-2026 and 30-12-2026 to receive your golden ticket with a unique ticket number.",
                icon: Gift,
              },
              {
                step: "02",
                title: "Draw (31 Dec Evening)",
                desc: "On 31-12-2026 evening, 3 random ticket numbers are drawn from all registered tickets for 1st, 2nd, and 3rd places.",
                icon: Sparkles,
              },
              {
                step: "03",
                title: "Announcement (1 Jan)",
                desc: "Winners are announced on 1-1-2027 at 10:40 AM IST, and our team contacts them via call and email.",
                icon: MessageCircle,
              },
              {
                step: "04",
                title: "Collaborate & Build",
                desc: "If the winner is interested, we proceed to collaborate and build their business website with free maintenance.",
                icon: Rocket,
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.step}
                  {...scrollMotion}
                  className="glass-luxury rounded-3xl border border-yellow-400/25 p-6 text-center space-y-3"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-yellow-400/40 bg-yellow-400/15 text-yellow-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="font-mono text-xs font-bold tracking-widest text-yellow-300">
                    STEP {step.step}
                  </div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 8. SHORT CLAIM FORM + FLIPPING GOLDEN TICKET REWARD */}
        <section id="claim-ticket" className="mx-auto max-w-3xl px-4 py-12 sm:py-16 sm:px-6">
          {registrationClosed ? (
            <motion.div
              {...scrollMotion}
              className="glass-luxury relative overflow-hidden rounded-3xl border border-yellow-400/35 p-8 sm:p-10 text-center space-y-4"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-500/15 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-200">
                Registration Closed
              </span>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-bold text-gold-shimmer">
                Registrations Ended on 30 December 2026
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Thank you for your interest! The registration window (20–30 Dec 2026) is now closed. Lucky Draw takes place on{" "}
                <strong className="text-white">{OFFER_CONFIG.drawDateDisplay}</strong> and winners are announced on{" "}
                <strong className="text-yellow-300">{OFFER_CONFIG.announcementDisplay}</strong>.
              </p>
              <div className="pt-2">
                <Link
                  href="/results"
                  className="btn-gold-shine inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-widest"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>View Draw Results</span>
                </Link>
              </div>
            </motion.div>
          ) : claimed ? (
            <div className="space-y-4">
              <CouponTicket
                offerCode={claimed.offerCode}
                fullName={claimed.fullName}
                businessType={claimed.businessType}
                city={claimed.city}
              />
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setClaimed(null)}
                  className="text-xs text-slate-400 hover:text-yellow-300 underline transition"
                >
                  Claim for another business
                </button>
              </div>
            </div>
          ) : (
            <motion.div
              {...scrollMotion}
              className="border-light-wrap"
            >
              <div className="glass-luxury relative overflow-hidden rounded-[calc(1.5rem-2px)] border border-transparent p-6 sm:p-10">
              {/* Top gold hairline & subtle corner glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FFD700] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-44 w-72 rounded-full bg-yellow-400/10 blur-3xl"
              />

              <div className="relative text-center mb-7 space-y-3">
                <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-2xl border border-yellow-400/30 bg-black/35 px-4 py-2 font-mono text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-200">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Registration: 20–30 Dec 2026
                  </span>
                  <span className="hidden sm:inline text-yellow-400/40">|</span>
                  <span className="inline-flex items-center gap-1.5 text-purple-200">
                    <Sparkles className="h-3 w-3 text-yellow-300" />
                    Lucky Draw: 31 Dec 2026 (Evening)
                  </span>
                </div>

                {referredBy && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-200">
                    <Ticket className="h-3 w-3 text-emerald-300" />
                    <span>Referred by ticket {referredBy}</span>
                  </div>
                )}

                <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-gold-shimmer">
                  Claim Your Golden Ticket
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                  Get your unique ticket number right away. Three random tickets win 1st, 2nd &amp; 3rd places.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="relative space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
                    {error}
                  </div>
                )}

                {/* Hidden honeypot spam field */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.websiteHoneypot}
                  onChange={(e) => setForm({ ...form, websiteHoneypot: e.target.value })}
                  className="hidden"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-mono text-slate-300 mb-1.5">
                      Your Name *
                    </label>
                    <div className="relative">
                      <input
                        id="fullName"
                        required
                        type="text"
                        placeholder="Ramesh Naidu"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className={`${inputClass} ${
                          form.fullName.trim().length >= 2 ? "border-emerald-400/55 pr-9" : ""
                        }`}
                      />
                      {form.fullName.trim().length >= 2 && (
                        <Check className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-xs font-mono text-slate-300 mb-1.5">
                      WhatsApp Number *
                    </label>
                    <div className="relative">
                      <input
                        id="phone"
                        required
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className={`${inputClass} ${
                          form.phone.replace(/\D/g, "").length >= 10 ? "border-emerald-400/55 pr-9" : ""
                        }`}
                      />
                      {form.phone.replace(/\D/g, "").length >= 10 && (
                        <Check className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-mono text-slate-300 mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <input
                        id="email"
                        required
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={`${inputClass} ${
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
                            ? "border-emerald-400/55 pr-9"
                            : ""
                        }`}
                      />
                      {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) && (
                        <Check className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="businessName" className="block text-xs font-mono text-slate-300 mb-1.5">
                      Business Name *
                    </label>
                    <div className="relative">
                      <input
                        id="businessName"
                        required
                        type="text"
                        placeholder="Sri Sai Jewellers"
                        value={form.businessName}
                        onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                        className={`${inputClass} ${
                          form.businessName.trim().length >= 2 ? "border-emerald-400/55 pr-9" : ""
                        }`}
                      />
                      {form.businessName.trim().length >= 2 && (
                        <Check className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="businessType" className="block text-xs font-mono text-slate-300 mb-1.5">
                      Business Type *
                    </label>
                    <div className="relative">
                      <input
                        id="businessType"
                        required
                        type="text"
                        placeholder="Clinic, Jewellery, Restaurant, etc."
                        value={form.businessType}
                        onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                        className={`${inputClass} ${
                          form.businessType.trim().length >= 2 ? "border-emerald-400/55 pr-9" : ""
                        }`}
                      />
                      {form.businessType.trim().length >= 2 && (
                        <Check className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-xs font-mono text-slate-300 mb-1.5">
                      City (AP / Telangana) *
                    </label>
                    <div className="relative">
                      <input
                        id="city"
                        required
                        type="text"
                        placeholder="Vijayawada, Hyderabad, Vizag..."
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className={`${inputClass} pr-9 ${
                          form.city.trim().length >= 2 ? "border-emerald-400/55" : ""
                        }`}
                      />
                      {form.city.trim().length >= 2 ? (
                        <Check className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                      ) : (
                        <MapPin className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-slate-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Security Check with Animated Verification State */}
                <motion.div
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : isCaptchaCorrect
                      ? { scale: [1, 1.02, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 transition-all duration-300 ${
                    isCaptchaCorrect
                      ? "border-emerald-400/70 bg-emerald-500/10 shadow-[0_0_24px_-6px_rgba(16,185,129,0.5)]"
                      : "border-yellow-400/25 bg-black/30"
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs text-slate-200">
                    <AnimatePresence mode="wait" initial={false}>
                      {isCaptchaCorrect ? (
                        <motion.span
                          key="verified-icon"
                          initial={prefersReducedMotion ? false : { scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 380, damping: 18 }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="shield-icon"
                          initial={prefersReducedMotion ? false : { scale: 0.85 }}
                          animate={{ scale: 1 }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-yellow-400/10 text-yellow-300"
                        >
                          <ShieldCheck className="h-4 w-4" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span>
                      Security Check:{" "}
                      <strong className="text-white font-mono">{captcha.prompt}</strong> = ?
                    </span>
                    <button
                      type="button"
                      onClick={() => setCaptcha(generateHardCaptcha())}
                      aria-label="New security question"
                      title="Try another question"
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:border-yellow-400/40 hover:text-yellow-300 transition"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <AnimatePresence>
                      {isCaptchaCorrect && (
                        <motion.span
                          initial={prefersReducedMotion ? false : { opacity: 0, x: 8, scale: 0.9 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, x: 8, scale: 0.9 }}
                          transition={{ duration: 0.25 }}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-200"
                        >
                          <Sparkles className="h-3 w-3" />
                          Verified
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <input
                      id="securityCheck"
                      required
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      placeholder="Answer"
                      value={captcha.answer}
                      onChange={(e) =>
                        setCaptcha({
                          ...captcha,
                          answer: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      className={`w-24 rounded-lg border px-3 py-1.5 text-sm text-white text-center focus:outline-none transition-colors ${
                        isCaptchaCorrect
                          ? "border-emerald-400 bg-emerald-950/40 text-emerald-100"
                          : "border-yellow-400/30 bg-[#070b22] focus:border-yellow-400"
                      }`}
                    />
                  </div>
                </motion.div>

                <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
                  <input
                    id="acceptedTerms"
                    type="checkbox"
                    required
                    checked={form.acceptedTerms}
                    onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-yellow-400/50 bg-[#070b22] accent-yellow-400 cursor-pointer"
                  />
                  <span>
                    I agree to the{" "}
                    <Link href="/terms" className="text-yellow-300 underline hover:text-yellow-200">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-yellow-300 underline hover:text-yellow-200">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-gold-shine inline-flex w-full items-center justify-center gap-2 rounded-xl py-4 text-xs font-bold uppercase tracking-[0.18em]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>UNLOCKING YOUR TICKET...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Claim your golden ticket</span>
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] font-mono text-slate-400">
                  100% Free · No entry fee · Instant unique ticket number
                </p>
              </form>
              </div>
            </motion.div>
          )}
        </section>

        {/* 9. FAQ ACCORDION */}
        <GoldenTicketFaq />
      </main>

      {/* FINAL BUTTON + CONTACT DETAILS IN FOOTER */}
      <Footer />
    </div>
  );
}
