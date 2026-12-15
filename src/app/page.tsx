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
import { WhatsAppUnlockStep } from "@/components/WhatsAppUnlockStep";
import { WinnersRevealStage } from "@/components/WinnersRevealStage";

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
  const [pendingUnlock, setPendingUnlock] = useState<{
    playerId: string;
    fullName: string;
    city: string;
    campaignName: string;
    drawDate: string;
    shareCount: number;
    shareTarget: number;
  } | null>(null);
  const [ticket, setTicket] = useState<{
    couponNumber: string;
    fullName: string;
    city: string;
    drawDate: string;
    campaignName: string;
    emailSent: boolean;
  } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [timeEnded, setTimeEnded] = useState(false);
  const [previewDrawMode, setPreviewDrawMode] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pMode = params.get("preview");
    if (pMode === "expired") setTimeEnded(true);
    if (pMode === "draw") {
      setTimeEnded(true);
      setPreviewDrawMode(true);
    }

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
        if (d.campaign?.drawDate && Date.now() >= new Date(d.campaign.drawDate).getTime()) {
          setTimeEnded(true);
        }
      })
      .finally(() => setLoadingCampaign(false));

    try {
      const savedId = sessionStorage.getItem("slrj_pending_player_id");
      if (savedId) {
        fetch(`/api/coupon/share?playerId=${encodeURIComponent(savedId)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((s) => {
            if (!s) return;
            if (s.isUnlocked && s.couponNumber) {
              setTicket({
                couponNumber: s.couponNumber,
                fullName: s.fullName,
                city: s.city,
                drawDate: s.drawDate,
                campaignName: s.campaignName,
                emailSent: true,
              });
            } else {
              setPendingUnlock(s);
            }
          });
      }
    } catch {
      // ignore
    }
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
      try {
        sessionStorage.setItem("slrj_pending_player_id", json.playerId);
      } catch {
        // ignore
      }
      setPendingUnlock(json);
      setTotalCoupons((c) => c + 1);
    } catch {
      setError("Network error. Please try again.");
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const winChancePct =
    totalCoupons <= 3
      ? 100
      : Number(((3 / totalCoupons) * 100).toFixed(totalCoupons >= 300 ? 2 : 1));

  const formattedDrawDate = (() => {
    const dt = campaign?.drawDate ? new Date(campaign.drawDate) : new Date("2026-12-31T18:30:00.000Z");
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
  })();

  const inputClass =
    "w-full rounded-xl border border-yellow-400/20 bg-[#070b22]/85 px-4 py-3 text-base sm:text-sm text-white placeholder-slate-500 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 focus:outline-none transition";

  // Live check so as soon as countdown hits 0, page switches to Winners Reveal Stage
  useEffect(() => {
    if (!campaign?.drawDate || timeEnded) return;
    const target = new Date(campaign.drawDate).getTime();
    const id = setInterval(() => {
      if (Date.now() >= target) setTimeEnded(true);
    }, 1000);
    return () => clearInterval(id);
  }, [campaign?.drawDate, timeEnded]);

  return (
    <div className="relative min-h-screen flex flex-col">
      <FireworksCanvas />
      <Navbar />

      {timeEnded ? (
        <main className="relative z-10 flex-1 flex items-center justify-center py-8">
          <WinnersRevealStage forcePreviewDraw={previewDrawMode} />
        </main>
      ) : (
      <main className="relative z-10 flex-1">
        {/* HERO SECTION */}
        <section className="mx-auto max-w-4xl min-h-[calc(100svh-84px)] flex flex-col justify-center items-center text-center px-4 py-8 sm:px-6">
          <div className="w-full flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-yellow-400/35 bg-purple-500/10 px-3.5 py-1 text-[11px] font-mono text-yellow-200 mb-3 backdrop-blur-md"
            >
              <Sparkles className="h-3 w-3 text-yellow-300" />
              NEW YEAR 2027 CELEBRATION • SLRJ DIGITAL
            </motion.div>

            {/* Tight 2-Line Headline */}
            <h1 className="font-[family-name:var(--font-playfair)] font-extrabold tracking-tight">
              <span className="block text-3xl sm:text-5xl lg:text-6xl text-white leading-[1.05]">
                {HEADLINE_LINE_1}
              </span>
              <span className="block text-5xl sm:text-7xl lg:text-8xl text-gold-shimmer leading-[0.95] -mt-0.5">
                2027
              </span>
            </h1>

            {/* Slim Single-Line Greeting Pill on Desktop */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-1.5 text-[11px] sm:text-xs text-slate-200 backdrop-blur-sm max-w-full lg:whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-yellow-300 shrink-0 hidden sm:inline" />
              <span className="leading-snug">
                <span className="font-semibold text-yellow-300">Advance Happy New Year 2027</span>{" "}
                from the SLRJ Digital team. Wishing you and your business a prosperous year ahead!
              </span>
            </motion.div>

            {/* Countdown + Live Draw Date IST */}
            <div className="mt-6 w-full max-w-md">
              {loadingCampaign ? (
                <div className="grid grid-cols-4 gap-3">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : (
                <CountdownTimer targetDate={campaign?.drawDate || "2026-12-31T18:30:00.000Z"} />
              )}
              <p className="mt-2.5 font-mono text-xs text-yellow-200/90">
                Live draw on {formattedDrawDate}
              </p>
              {!loadingCampaign && (
                <div className="mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono text-emerald-200 backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span>
                    Coupon Win Chance:{" "}
                    <strong className="text-yellow-300 font-bold">{winChancePct}%</strong>{" "}
                    <span className="text-slate-300">
                      {totalCoupons === 0
                        ? "(3 winners · Be the first to enter)"
                        : `(3 winners from ${totalCoupons} ${totalCoupons === 1 ? "registration" : "registrations"})`}
                    </span>
                  </span>
                </div>
              )}
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <a
                href="#register"
                onClick={handleHeroRegisterClick}
                className="btn-gold-shine inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-xs font-bold uppercase tracking-widest"
              >
                Register Now — Free
                <ArrowDown className="h-4 w-4" />
              </a>
              <Link
                href="/check-coupon"
                className="btn-glass inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-wider"
              >
                <Ticket className="h-4 w-4 text-yellow-300" />
                My Coupon
              </Link>
            </div>

            {/* Three Trust Badges */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-300">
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

          {/* Animated Scroll-Down Mouse Icon */}
          <div className="mt-8 flex justify-center">
            <a
              href="#draw-machine"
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

        {/* LUCKY DRAW BALL MACHINE SECTION (Separate Section) */}
        <section id="draw-machine" className="mx-auto max-w-xl px-4 py-14 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-6"
          >
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">
              LIVE DRAW SIMULATION
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              Lucky Draw Ball Machine
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-luxury rounded-3xl p-4 sm:p-6 text-center relative overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

            <div className="flex-1 flex items-center justify-center">
              <LuckyDrawBallMachine playerCount={totalCoupons} />
            </div>

            {/* Conditional Plate (>= 50 vs < 50) */}
            {totalCoupons >= 50 ? (
              <div className="mt-3 rounded-2xl border border-yellow-300/70 bg-gradient-to-r from-[#FFB300]/20 via-[#FFD700]/30 to-[#FFB300]/20 px-4 py-2.5 shadow-[0_0_25px_-6px_rgba(255,215,0,0.5)]">
                <div className="font-mono text-[11px] uppercase tracking-widest text-yellow-200">
                  TOTAL PLAYERS REGISTERED
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-playfair)] text-3xl font-extrabold text-gold-shimmer">
                  <AnimatedCount target={totalCoupons} />
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-2xl border border-yellow-300/60 bg-gradient-to-r from-[#FFB300]/15 via-[#FFD700]/25 to-[#FFB300]/15 px-4 py-3 shadow-[0_0_25px_-6px_rgba(255,215,0,0.4)] flex items-center justify-center gap-2.5">
                <Clock className="h-4 w-4 text-yellow-300 animate-pulse shrink-0" />
                <span className="font-mono text-xs font-bold tracking-wider text-yellow-100">
                  Registrations open until 31 December
                </span>
              </div>
            )}
          </motion.div>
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
                prize: campaign?.prizeFirst || "75% Discount on Website Development",
                glow: "border-yellow-400/70 shadow-[0_0_40px_-10px_rgba(255,215,0,0.45)]",
                iconColor: "text-yellow-300",
              },
              {
                rank: "2ND PRIZE — SILVER",
                prize: campaign?.prizeSecond || "50% Discount on Website Development",
                glow: "border-slate-300/50 shadow-[0_0_35px_-12px_rgba(226,232,240,0.35)]",
                iconColor: "text-slate-200",
              },
              {
                rank: "3RD PRIZE — BRONZE",
                prize: campaign?.prizeThird || "25% Discount on Website Development",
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
          ) : pendingUnlock ? (
            <WhatsAppUnlockStep
              playerId={pendingUnlock.playerId}
              fullName={pendingUnlock.fullName}
              initialShareCount={pendingUnlock.shareCount}
              shareTarget={pendingUnlock.shareTarget}
              onUnlocked={(couponNumber, emailSent) => {
                try {
                  sessionStorage.removeItem("slrj_pending_player_id");
                } catch {
                  // ignore
                }
                setTicket({
                  couponNumber,
                  fullName: pendingUnlock.fullName,
                  city: pendingUnlock.city,
                  drawDate: pendingUnlock.drawDate,
                  campaignName: pendingUnlock.campaignName,
                  emailSent,
                });
                setPendingUnlock(null);
              }}
            />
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
                            suppressHydrationWarning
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
                      suppressHydrationWarning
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
                      suppressHydrationWarning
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
                    suppressHydrationWarning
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
      )}

      <Footer />
    </div>
  );
}
