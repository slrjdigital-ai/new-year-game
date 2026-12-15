"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowDown,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Gift,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FireworksCanvas } from "@/components/FireworksCanvas";
import { CountdownTimer } from "@/components/CountdownTimer";
import { CouponTicket } from "@/components/CouponTicket";

const LuckyDrawBallMachine = dynamic(
  () => import("@/components/LuckyDrawBallMachine").then((m) => m.LuckyDrawBallMachine),
  { ssr: false, loading: () => <div className="mx-auto h-[290px] w-[260px]" /> }
);

interface Campaign {
  campaignName: string;
  tagline: string;
  drawDate: string;
  prizeFirst: string;
  prizeSecond: string;
  prizeThird: string;
  registrationsOpen: boolean;
  drawCompleted: boolean;
  resultsPublished: boolean;
}

const HEADLINE_LINE_1 = "Win Big This New Year";

const FAQS = [
  {
    q: "Is registration completely free?",
    a: "Yes! Entering the SLRJ Digital New Year 2027 Lucky Draw is 100% free with no purchase required.",
  },
  {
    q: "Can I register more than once?",
    a: "No. To keep the draw fair, only one entry per WhatsApp phone number and per email address is permitted.",
  },
  {
    q: "How are the 3 winners selected?",
    a: "On draw day, our system uses cryptographically secure random selection so every active coupon has an equal chance.",
  },
  {
    q: "How will I know if I won?",
    a: "Check your coupon status anytime on 'Check My Coupon' or 'Results'. SLRJ Digital also contacts winners directly via WhatsApp & email.",
  },
];

function AnimatedCount({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return <span>{val.toLocaleString()}</span>;
}

export default function HomePage() {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [totalCoupons, setTotalCoupons] = useState(0);
  const [loadingCampaign, setLoadingCampaign] = useState(true);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    acceptedTerms: false,
    websiteHoneypot: "",
  });
  const [captcha, setCaptcha] = useState({ a: 4, b: 3, answer: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [ticket, setTicket] = useState<{
    couponNumber: string;
    fullName: string;
    city: string;
    drawDate: string;
    campaignName: string;
    emailSent: boolean;
  } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setCaptcha({
      a: Math.floor(Math.random() * 8) + 2,
      b: Math.floor(Math.random() * 8) + 1,
      answer: "",
    });
    fetch("/api/campaign")
      .then((r) => r.json())
      .then((d) => {
        setCampaign(d.campaign);
        setTotalCoupons(d.totalCoupons || 0);
      })
      .finally(() => setLoadingCampaign(false));
  }, []);

  const filledSteps = [
    form.fullName.trim().length >= 2,
    /^[+\d\s()-]{8,20}$/.test(form.phone.trim()),
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()),
    form.city.trim().length >= 2,
    Number(captcha.answer) === captcha.a + captcha.b,
    form.acceptedTerms,
  ];
  const formProgress = Math.round((filledSteps.filter(Boolean).length / filledSteps.length) * 100);

  const handleHeroRegisterClick = () => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.72 },
        colors: ["#FFD700", "#F5B301", "#FFFFFF"],
      });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.acceptedTerms) {
      setError("Please accept the campaign terms & privacy policy.");
      setShakeKey((k) => k + 1);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          captchaA: captcha.a,
          captchaB: captcha.b,
          captchaAnswer: Number(captcha.answer),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not complete registration.");
        setShakeKey((k) => k + 1);
        setSubmitting(false);
        return;
      }
      setTicket(json);
      setTotalCoupons((c) => c + 1);
    } catch {
      setError("Network error. Please try again.");
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const formattedDrawDate = campaign?.drawDate
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      }).format(new Date(campaign.drawDate)) + " IST"
    : "1 January 2027, 12:00 AM IST";

  const inputClass =
    "w-full rounded-xl border border-yellow-400/20 bg-[#070b22]/85 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 focus:outline-none transition";

  return (
    <div className="relative min-h-screen flex flex-col">
      <FireworksCanvas />
      <Navbar />

      <main className="relative z-10 flex-1">
        {/* HERO SECTION */}
        <section className="mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6 sm:pt-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr] items-stretch">
            {/* Left Column */}
            <div className="flex flex-col justify-center text-center lg:text-left">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 rounded-full border border-yellow-400/35 bg-purple-500/10 px-4 py-1.5 text-xs font-mono text-yellow-200 mb-4 backdrop-blur-md"
                >
                  <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                  NEW YEAR 2027 CELEBRATION • SLRJ DIGITAL
                </motion.div>

                {/* Clean 2-Line Headline */}
                <h1 className="font-[family-name:var(--font-playfair)] font-extrabold tracking-tight">
                  <span className="block text-3xl sm:text-4xl lg:text-5xl text-white leading-tight">
                    {HEADLINE_LINE_1}
                  </span>
                  <span className="block text-5xl sm:text-6xl lg:text-7xl text-gold-shimmer leading-none mt-1">
                    2027
                  </span>
                </h1>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl mx-auto lg:mx-0"
                >
                  {campaign?.tagline ||
                    "Celebrate 2027 with SLRJ Digital — Win Custom Websites, UI/UX Redesigns & AI Growth Solutions."}
                </motion.p>

                {/* Countdown + Live Draw Date IST */}
                <div className="mt-6">
                  {loadingCampaign ? (
                    <div className="grid grid-cols-4 gap-3 max-w-md mx-auto lg:mx-0">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    <div className="lg:max-w-md">
                      <CountdownTimer targetDate={campaign?.drawDate || "2027-01-01T18:00:00.000Z"} />
                    </div>
                  )}
                  <p className="mt-2.5 font-mono text-xs text-yellow-200/90">
                    Live draw on {formattedDrawDate}
                  </p>
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <a
                    href="#register"
                    onClick={handleHeroRegisterClick}
                    className="btn-gold-shine inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-8 py-4 text-xs font-bold uppercase tracking-widest"
                  >
                    Register Now — Free
                    <ArrowDown className="h-4 w-4" />
                  </a>
                  <Link
                    href="/check-coupon"
                    className="btn-glass inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-7 py-4 text-xs font-bold uppercase tracking-wider"
                  >
                    <Ticket className="h-4 w-4 text-yellow-300" />
                    My Coupon
                  </Link>
                </div>

                {/* Three Trust Badges */}
                <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                    Free to enter
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-yellow-300" />
                    One entry per person
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-yellow-300" />
                    3 winners drawn live
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Lucky Draw Ball Machine */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="glass-luxury rounded-3xl p-6 text-center relative overflow-hidden flex flex-col justify-between"
            >
              <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

              <div className="flex-1 flex items-center justify-center py-2">
                <LuckyDrawBallMachine playerCount={totalCoupons} />
              </div>

              {/* Conditional Plate (>= 50 vs < 50) */}
              {totalCoupons >= 50 ? (
                <div className="mt-4 rounded-2xl border border-yellow-300/70 bg-gradient-to-r from-[#FFB300]/20 via-[#FFD700]/30 to-[#FFB300]/20 px-4 py-3 shadow-[0_0_25px_-6px_rgba(255,215,0,0.5)]">
                  <div className="font-mono text-[11px] uppercase tracking-widest text-yellow-200">
                    TOTAL PLAYERS REGISTERED
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-playfair)] text-4xl font-extrabold text-gold-shimmer">
                    <AnimatedCount target={totalCoupons} />
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-yellow-300/60 bg-gradient-to-r from-[#FFB300]/15 via-[#FFD700]/25 to-[#FFB300]/15 px-4 py-3.5 shadow-[0_0_25px_-6px_rgba(255,215,0,0.4)] flex items-center justify-center gap-2.5">
                  <Clock className="h-4 w-4 text-yellow-300 animate-pulse shrink-0" />
                  <span className="font-mono text-xs font-bold tracking-wider text-yellow-100">
                    Registrations open until 31 December
                  </span>
                </div>
              )}
            </motion.div>
          </div>

          {/* Animated Scroll-Down Mouse Icon */}
          <div className="mt-10 flex justify-center">
            <a
              href="#how-it-works"
              aria-label="Scroll down"
              className="flex flex-col items-center gap-1.5 text-slate-400 hover:text-yellow-300 transition"
            >
              <div className="h-8 w-5 rounded-full border-2 border-yellow-400/50 flex justify-center p-1">
                <motion.span
                  animate={{ y: [0, 10, 0], opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="h-1.5 w-1.5 rounded-full bg-yellow-300"
                />
              </div>
              <span className="font-mono text-[10px] tracking-widest uppercase">Scroll</span>
            </a>
          </div>
        </section>

        {/* HOW IT WORKS (Animated 3 Steps + Self-Drawing Line) */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="text-center mb-10"
          >
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">HOW IT WORKS</span>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              Three Steps to Your Golden Ticket
            </h2>
          </motion.div>

          <div className="relative grid gap-6 md:grid-cols-3">
            {/* Self-drawing connecting line on desktop */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
              className="hidden md:block absolute top-14 left-[16%] right-[16%] h-[2px] origin-left bg-gradient-to-r from-yellow-400/20 via-yellow-400 to-pink-400/40"
            />

            {[
              {
                step: "01",
                icon: UserPlus,
                title: "Register Free",
                desc: "Complete your details in 30 seconds with instant validation.",
              },
              {
                step: "02",
                icon: Ticket,
                title: "Get Your Coupon",
                desc: "Watch your golden SLRJ-2027 ticket reveal with download & WhatsApp share.",
              },
              {
                step: "03",
                icon: Gift,
                title: "Win on Draw Day",
                desc: "3 lucky winners are chosen fairly via cryptographic draw.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15 }}
                  className="glass-luxury relative z-10 rounded-3xl p-6 text-center"
                >
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400/25 to-purple-500/20 border border-yellow-400/40 text-yellow-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-yellow-300">STEP {item.step}</span>
                  <h3 className="mt-1 font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* PRIZES SECTION (3D Tilt Cards: Gold, Silver, Bronze) */}
        <section id="prizes" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">LUXURY REWARDS</span>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              New Year 2027 Grand Prizes
            </h2>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                rank: "1ST PRIZE — GOLD",
                prize: campaign?.prizeFirst || "100% Free Custom Business Website + 3 Months Support",
                glow: "border-yellow-400/70 shadow-[0_0_40px_-10px_rgba(255,215,0,0.45)]",
                iconColor: "text-yellow-300",
              },
              {
                rank: "2ND PRIZE — SILVER",
                prize: campaign?.prizeSecond || "50% OFF Website Development or AI Automation Setup",
                glow: "border-slate-300/50 shadow-[0_0_35px_-12px_rgba(226,232,240,0.35)]",
                iconColor: "text-slate-200",
              },
              {
                rank: "3RD PRIZE — BRONZE",
                prize: campaign?.prizeThird || "Free UI/UX Audit & High-Converting Landing Page Design",
                glow: "border-amber-500/50 shadow-[0_0_35px_-12px_rgba(245,158,11,0.35)]",
                iconColor: "text-amber-400",
              },
            ].map((p, idx) => (
              <motion.div
                key={p.rank}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.12 }}
                whileHover={{ y: -8, rotateX: 4, rotateY: -4, scale: 1.02 }}
                className={`glass-luxury rounded-3xl p-7 text-center transition-shadow ${p.glow}`}
              >
                <Award className={`mx-auto h-10 w-10 mb-3 ${p.iconColor}`} />
                <div className="font-mono text-xs font-bold tracking-widest text-yellow-200">{p.rank}</div>
                <p className="mt-3 font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                  {p.prize}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* REGISTRATION / COUPON REVEAL */}
        <section id="register" className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
          {ticket ? (
            <div className="glass-luxury rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="text-center">
                <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400 mb-2" />
                <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-extrabold text-gold-shimmer">
                  Welcome to New Year 2027!
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  {ticket.emailSent
                    ? "Your golden ticket has been emailed. Download or share it below!"
                    : "Save your golden ticket below or share it with friends!"}
                </p>
              </div>
              <CouponTicket
                couponNumber={ticket.couponNumber}
                fullName={ticket.fullName}
                city={ticket.city}
                campaignName={ticket.campaignName}
                drawDate={ticket.drawDate}
              />
            </div>
          ) : (
            <motion.div
              key={shakeKey}
              animate={error ? { x: [-8, 8, -6, 6, 0] } : {}}
              transition={{ duration: 0.35 }}
              className="glass-luxury rounded-3xl p-6 sm:p-8 relative overflow-hidden"
            >
              {/* Multi-step completion progress bar */}
              <div className="mb-6">
                <div className="flex justify-between font-mono text-[11px] text-yellow-200 mb-1.5">
                  <span>ENTRY PROGRESS</span>
                  <span>{formProgress}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    animate={{ width: `${formProgress}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-[#FFD700] via-pink-400 to-[#F5B301]"
                  />
                </div>
              </div>

              <div className="mb-6 text-center">
                <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-bold text-white">
                  Claim Your Golden Coupon
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  One entry per WhatsApp number &amp; email address.
                </p>
              </div>

              {campaign && !campaign.registrationsOpen ? (
                <div className="rounded-2xl border border-amber-400/40 bg-amber-950/30 p-6 text-center text-sm text-amber-200">
                  Registrations are currently closed. Check your coupon or view draw results.
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  {error && (
                    <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
                      {error}
                    </div>
                  )}

                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.websiteHoneypot}
                    onChange={(e) => setForm({ ...form, websiteHoneypot: e.target.value })}
                    className="hidden"
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { key: "fullName" as const, label: "Full Name *", type: "text", ph: "Rahul Kumar", valid: filledSteps[0] },
                      { key: "phone" as const, label: "WhatsApp Number *", type: "tel", ph: "+91 98200 11223", valid: filledSteps[1] },
                      { key: "email" as const, label: "Email Address *", type: "email", ph: "you@example.com", valid: filledSteps[2] },
                      { key: "city" as const, label: "City *", type: "text", ph: "Mumbai", valid: filledSteps[3] },
                    ].map((f) => (
                      <div key={f.key} className="relative">
                        <label className="block text-xs font-mono text-slate-300 mb-1">{f.label}</label>
                        <div className="relative">
                          <input
                            required
                            type={f.type}
                            placeholder={f.ph}
                            value={form[f.key]}
                            onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                            className={inputClass}
                          />
                          {f.valid && (
                            <Check className="absolute right-3 top-3.5 h-4 w-4 text-emerald-400" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-yellow-400/20 bg-black/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <ShieldCheck className="h-4 w-4 text-yellow-300" />
                      <span>
                        Security Check: <strong className="text-white">{captcha.a} + {captcha.b}</strong> = ?
                      </span>
                    </div>
                    <input
                      required
                      type="number"
                      placeholder="Answer"
                      value={captcha.answer}
                      onChange={(e) => setCaptcha({ ...captcha, answer: e.target.value })}
                      className="w-24 rounded-lg border border-yellow-400/30 bg-[#070b22] px-3 py-1.5 text-sm text-white text-center focus:outline-none"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.acceptedTerms}
                      onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-yellow-400"
                    />
                    <span>
                      I accept the{" "}
                      <Link href="/privacy" className="text-yellow-300 underline">
                        Rules, Terms &amp; Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold-shine w-full rounded-xl py-4 text-xs font-bold uppercase tracking-[0.2em]"
                  >
                    {submitting ? "GENERATING GOLDEN TICKET..." : "GET MY LUCKY DRAW COUPON"}
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
          <div className="text-center">
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">FAQ</span>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-3xl font-bold text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="glass-luxury rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-yellow-300 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-xs leading-relaxed text-slate-300">{item.a}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
