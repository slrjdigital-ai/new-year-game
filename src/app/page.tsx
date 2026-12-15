"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowDown,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Gift,
  Loader2,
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
import { GoldenTicketFaq } from "@/components/GoldenTicketFaq";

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

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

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
      const savedId =
        localStorage.getItem("slrj_player_id") ||
        sessionStorage.getItem("slrj_pending_player_id");
      if (savedId) {
        fetch(`/api/coupon/share?playerId=${encodeURIComponent(savedId)}`)
          .then((r) => {
            if (r.status === 404) {
              try {
                localStorage.removeItem("slrj_player_id");
                sessionStorage.removeItem("slrj_pending_player_id");
              } catch {
                // ignore
              }
              return null;
            }
            return r.ok ? r.json() : null;
          })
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
          })
          .catch(() => {});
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
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          captchaA: captcha.a,
          captchaB: captcha.b,
          captchaAnswer: Number(captcha.answer),
        }),
      });
      const orderJson = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderJson.error || "Could not start ₹11 payment.");
        setShakeKey((k) => k + 1);
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      const RazorpayCtor = (
        window as unknown as {
          Razorpay?: new (opts: Record<string, unknown>) => {
            open: () => void;
            on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
          };
        }
      ).Razorpay;

      if (!loaded || !RazorpayCtor) {
        setError("Could not load Razorpay Checkout. Please check your connection and try again.");
        setShakeKey((k) => k + 1);
        setSubmitting(false);
        return;
      }

      const rzp = new RazorpayCtor({
        key: orderJson.keyId,
        amount: orderJson.amount,
        currency: orderJson.currency,
        name: "SLRJ Digital",
        description: "New Year 2027 Lucky Draw Entry (₹11)",
        order_id: orderJson.orderId,
        prefill: {
          name: form.fullName.trim(),
          email: form.email.trim(),
          contact: form.phone.trim(),
        },
        theme: {
          color: "#FFD700",
        },
        handler: async (paymentRes: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const res = await fetch("/api/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...form,
                captchaA: captcha.a,
                captchaB: captcha.b,
                captchaAnswer: Number(captcha.answer),
                razorpayOrderId: paymentRes.razorpay_order_id,
                razorpayPaymentId: paymentRes.razorpay_payment_id,
                razorpaySignature: paymentRes.razorpay_signature,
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
              localStorage.setItem("slrj_player_id", json.playerId);
              sessionStorage.setItem("slrj_pending_player_id", json.playerId);
            } catch {
              // ignore
            }
            setPendingUnlock(json);
            setTotalCoupons((c) => c + 1);
          } catch {
            setError("Network error while verifying payment. Please try again.");
            setShakeKey((k) => k + 1);
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError("Payment was cancelled. Complete the ₹11 payment to claim your coupon.");
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setSubmitting(false);
        setError(resp?.error?.description || "Payment failed. Please try again.");
        setShakeKey((k) => k + 1);
      });

      rzp.open();
    } catch {
      setError("Network error. Please try again.");
      setShakeKey((k) => k + 1);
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
        <section className="relative mx-auto max-w-5xl min-h-[calc(100svh-80px)] flex flex-col justify-center items-center text-center px-4 py-6 sm:px-6 overflow-hidden">
          {/* Ambient Luxury Radial Spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[54%] h-[420px] w-[640px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,215,0,0.13)_0%,rgba(166,61,255,0.10)_42%,transparent_72%)] blur-2xl"
          />

          <div className="relative z-10 w-full flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-yellow-400/40 bg-[#0d1736]/80 px-4 py-1.5 text-[11px] font-mono tracking-[0.18em] text-yellow-200 mb-4 backdrop-blur-md shadow-[0_0_24px_-6px_rgba(255,215,0,0.35)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
              <span>NEW YEAR 2027 CELEBRATION • SLRJ DIGITAL</span>
            </motion.div>

            {/* Tight 2-Line Headline */}
            <h1 className="font-[family-name:var(--font-playfair)] font-extrabold tracking-tight">
              <span className="block text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06] drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)]">
                {HEADLINE_LINE_1}
              </span>
              <span className="block text-6xl sm:text-7xl lg:text-8xl text-gold-shimmer leading-[0.95] mt-0.5 drop-shadow-[0_0_32px_rgba(255,215,0,0.35)]">
                2027
              </span>
            </h1>

            {/* Clean Editorial Greeting */}
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-3.5 max-w-xl text-xs sm:text-sm text-slate-300 leading-relaxed"
            >
              <span className="font-semibold text-yellow-300">Advance Happy New Year 2027</span>{" "}
              from the SLRJ Digital team — wishing you and your business a prosperous year ahead!
            </motion.p>

            {/* Framed Countdown Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="glass-luxury relative mt-6 w-full max-w-lg rounded-3xl border border-yellow-400/25 px-4 py-5 sm:px-6 sm:py-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),0_0_40px_-16px_rgba(255,215,0,0.22)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-yellow-300/60 to-transparent"
              />

              {loadingCampaign ? (
                <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : (
                <CountdownTimer targetDate={campaign?.drawDate || "2026-12-31T18:30:00.000Z"} />
              )}

              <div className="mt-4 flex flex-col items-center gap-2.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-xs text-yellow-200/90">
                  <Clock className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
                  <span>Live draw on {formattedDrawDate}</span>
                </p>

                {!loadingCampaign && (
                  <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-1.5 text-[11px] sm:text-xs font-mono text-emerald-200 backdrop-blur-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span>
                      Win Chance:{" "}
                      <strong className="text-yellow-300 font-bold">{winChancePct}%</strong>{" "}
                      <span className="text-slate-300">
                        {totalCoupons === 0
                          ? "· 3 winners · Be the first to enter"
                          : `· 3 winners from ${totalCoupons} ${totalCoupons === 1 ? "entry" : "entries"}`}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
              <a
                href="#register"
                onClick={handleHeroRegisterClick}
                className="btn-gold-shine inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-xs font-bold uppercase tracking-widest"
              >
                Register Now — ₹11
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
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                ₹11 entry fee
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                <UserCheck className="h-3.5 w-3.5 text-yellow-300" />
                One entry per person
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                <Trophy className="h-3.5 w-3.5 text-yellow-300" />
                3 winners drawn live
              </span>
            </div>
          </div>

          {/* Animated Scroll-Down Mouse Icon */}
          <div className="relative z-10 mt-6 flex justify-center">
            <a
              href="#draw-machine"
              aria-label="Scroll down"
              className="flex flex-col items-center gap-1.5 text-slate-400 hover:text-yellow-300 transition"
            >
              <div className="h-7 w-4.5 rounded-full border-2 border-yellow-400/50 flex justify-center p-1">
                <motion.span
                  animate={{ y: [0, 8, 0], opacity: [1, 0.2, 1] }}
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
            className="text-center mb-12 space-y-2"
          >
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">HOW IT WORKS</span>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              Three Steps to Your Golden Ticket
            </h2>
            <p className="text-sm text-slate-300">
              Fast, secure ₹11 entry, and 100% transparent from registration to draw day.
            </p>
          </motion.div>

          <div className="relative grid gap-6 md:grid-cols-3">
            {/* Self-drawing connecting line + traveling energy pulse on desktop */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
              className="hidden md:block absolute top-14 left-[16%] right-[16%] h-[2px] origin-left overflow-hidden bg-gradient-to-r from-yellow-400/20 via-yellow-400/70 to-purple-400/40"
            >
              <motion.span
                aria-hidden="true"
                animate={{ x: ["-100%", "300%"] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.8 }}
                className="block h-full w-1/3 bg-gradient-to-r from-transparent via-yellow-200 to-transparent"
              />
            </motion.div>

            {[
              {
                step: "01",
                icon: UserPlus,
                title: "Register for ₹11",
                desc: "Complete your details in 30 seconds and pay ₹11 securely via Razorpay.",
                accent: "from-yellow-400/25 via-amber-400/15 to-purple-500/20",
              },
              {
                step: "02",
                icon: Ticket,
                title: "Get Your Coupon",
                desc: "Watch your golden SLRJ-2027 ticket reveal with download & WhatsApp share.",
                accent: "from-yellow-400/30 via-yellow-300/15 to-blue-500/20",
              },
              {
                step: "03",
                icon: Gift,
                title: "Win on Draw Day",
                desc: "3 lucky winners are chosen fairly via cryptographic draw.",
                accent: "from-yellow-400/25 via-emerald-400/15 to-purple-500/20",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.14, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="group glass-luxury relative z-10 overflow-hidden rounded-3xl border border-yellow-400/25 p-7 text-center transition-all duration-300 hover:border-yellow-400/60 hover:shadow-[0_22px_50px_-14px_rgba(255,215,0,0.3)]"
                >
                  {/* Top gold hairline */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-yellow-300/60 to-transparent opacity-60 transition-opacity group-hover:opacity-100"
                  />
                  {/* Hover shine sweep */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-all duration-700 ease-out group-hover:left-[140%]"
                  />
                  {/* Subtle Watermark Step Number */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-4 font-[family-name:var(--font-playfair)] text-4xl font-black text-yellow-300/[0.08] transition-colors group-hover:text-yellow-300/[0.16]"
                  >
                    {item.step}
                  </span>

                  <motion.div
                    whileHover={{ rotate: [0, -6, 6, 0] }}
                    transition={{ duration: 0.45 }}
                    className={`relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} border border-yellow-400/45 text-yellow-300 shadow-[0_0_24px_-6px_rgba(255,215,0,0.45)] transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon className="h-7 w-7" />
                  </motion.div>

                  <span className="inline-block rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest text-yellow-300">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2.5 font-[family-name:var(--font-playfair)] text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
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
            viewport={{ once: true, amount: 0.25 }}
            className="text-center mb-12 space-y-2"
          >
            <span className="font-mono text-xs tracking-widest text-yellow-300 uppercase">LUXURY REWARDS</span>
            <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-bold text-white">
              New Year 2027 Grand Prizes
            </h2>
            <p className="text-sm text-slate-300">
              Three lucky winners will unlock exclusive SLRJ Digital rewards.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3 md:items-center">
            {[
              {
                rank: "1ST PRIZE — GOLD",
                badge: "GRAND WINNER",
                prize: campaign?.prizeFirst || "75% Discount on Website Development",
                cardBg:
                  "bg-gradient-to-b from-[#FFD700]/16 via-[#101b35]/88 to-[#080d1c]/95",
                borderGlow:
                  "border-[#FFD700]/75 shadow-[0_0_50px_-12px_rgba(255,215,0,0.55)] hover:shadow-[0_24px_60px_-10px_rgba(255,215,0,0.7)]",
                medallion:
                  "from-[#FFD700]/35 to-[#F5B301]/15 border-[#FFD700]/70 text-[#FFD700] shadow-[0_0_28px_-4px_rgba(255,215,0,0.65)]",
                rankColor: "text-[#FFD700]",
                badgeClass: "border-[#FFD700]/50 bg-[#FFD700]/15 text-[#FFD700]",
                elevated: true,
                autoShine: true,
              },
              {
                rank: "2ND PRIZE — SILVER",
                badge: "RUNNER UP",
                prize: campaign?.prizeSecond || "50% Discount on Website Development",
                cardBg:
                  "bg-gradient-to-b from-slate-200/12 via-[#101b35]/88 to-[#080d1c]/95",
                borderGlow:
                  "border-slate-300/55 shadow-[0_0_40px_-14px_rgba(226,232,240,0.4)] hover:shadow-[0_22px_52px_-12px_rgba(226,232,240,0.55)]",
                medallion:
                  "from-slate-200/25 to-slate-400/10 border-slate-300/60 text-slate-100 shadow-[0_0_24px_-6px_rgba(226,232,240,0.5)]",
                rankColor: "text-slate-200",
                badgeClass: "border-slate-300/40 bg-slate-200/10 text-slate-200",
                elevated: false,
                autoShine: false,
              },
              {
                rank: "3RD PRIZE — BRONZE",
                badge: "FINALIST",
                prize: campaign?.prizeThird || "25% Discount on Website Development",
                cardBg:
                  "bg-gradient-to-b from-amber-500/14 via-[#101b35]/88 to-[#080d1c]/95",
                borderGlow:
                  "border-amber-500/55 shadow-[0_0_40px_-14px_rgba(245,158,11,0.4)] hover:shadow-[0_22px_52px_-12px_rgba(245,158,11,0.55)]",
                medallion:
                  "from-amber-500/25 to-orange-600/10 border-amber-400/60 text-amber-300 shadow-[0_0_24px_-6px_rgba(245,158,11,0.5)]",
                rankColor: "text-amber-300",
                badgeClass: "border-amber-400/40 bg-amber-500/10 text-amber-200",
                elevated: false,
                autoShine: false,
              },
            ].map((p, idx) => (
              <motion.div
                key={p.rank}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.14, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -10, rotateX: 4, rotateY: -4, scale: 1.03 }}
                className={`group relative overflow-hidden rounded-3xl border p-7 text-center backdrop-blur-xl transition-all duration-300 [perspective:1000px] ${p.cardBg} ${p.borderGlow} ${
                  p.elevated ? "md:-translate-y-2 md:py-9" : ""
                }`}
              >
                {/* Top metallic hairline */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
                />

                {/* Shine sweep (continuous subtle on Gold, hover on all) */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent transition-all duration-700 ease-out group-hover:left-[140%] ${
                    p.autoShine ? "animate-[autoShine_5s_ease-in-out_infinite]" : ""
                  }`}
                />

                <div className="mb-4 flex justify-center">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest ${p.badgeClass}`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {p.badge}
                  </span>
                </div>

                {/* Floating Medallion Icon */}
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{
                    duration: 3 + idx * 0.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border bg-gradient-to-br ${p.medallion} transition-transform duration-300 group-hover:scale-110`}
                >
                  {p.elevated ? <Trophy className="h-8 w-8" /> : <Award className="h-8 w-8" />}
                </motion.div>

                <div className={`font-mono text-xs font-bold tracking-widest ${p.rankColor}`}>
                  {p.rank}
                </div>
                <p className="mt-3 font-[family-name:var(--font-playfair)] text-xl sm:text-2xl font-bold leading-snug text-white">
                  {p.prize}
                </p>

                <div className="mt-5 border-t border-white/10 pt-3 font-mono text-[11px] text-slate-300">
                  1 Lucky Winner Selected Live
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* REGISTRATION / COUPON REVEAL */}
        <section id="register" className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
          <AnimatePresence mode="wait">
            {ticket ? (
              <motion.div
                key="ticket-revealed"
                initial={{ opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="glass-luxury relative overflow-hidden rounded-3xl border border-yellow-400/40 p-6 sm:p-8 space-y-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),0_0_45px_-15px_rgba(255,215,0,0.3)]"
              >
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
                  >
                    <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400 mb-2" />
                  </motion.div>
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
              </motion.div>
            ) : pendingUnlock ? (
              <motion.div
                key="pending-unlock"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <WhatsAppUnlockStep
                  playerId={pendingUnlock.playerId}
                  fullName={pendingUnlock.fullName}
                  initialShareCount={pendingUnlock.shareCount}
                  shareTarget={pendingUnlock.shareTarget}
                  onUnlocked={(couponNumber, emailSent) => {
                    try {
                      localStorage.setItem("slrj_player_id", pendingUnlock.playerId);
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
              </motion.div>
            ) : (
              <motion.div
                key={`register-form-${shakeKey}`}
                initial={{ opacity: 0, y: 32, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                animate={error ? { x: [-8, 8, -6, 6, 0], opacity: 1, y: 0, scale: 1 } : undefined}
                exit={{ opacity: 0, scale: 0.96, y: -12 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="glass-luxury relative overflow-hidden rounded-3xl border border-yellow-400/25 p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),0_0_40px_-16px_rgba(255,215,0,0.2)]"
              >
                {/* Top gold hairline */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-yellow-300/60 to-transparent"
                />

                {/* Animated Submit Overlay */}
                <AnimatePresence>
                  {submitting && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#080d1c]/88 backdrop-blur-md p-6 text-center"
                    >
                      <div className="relative flex h-20 w-20 items-center justify-center">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 rounded-full border-2 border-yellow-400/20 border-t-[#FFD700]"
                        />
                        <motion.div
                          animate={{ scale: [1, 1.12, 1] }}
                          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#F5B301] text-[#080d1c] shadow-[0_0_28px_rgba(255,215,0,0.65)]"
                        >
                          <Ticket className="h-6 w-6" />
                        </motion.div>
                      </div>
                      <h3 className="mt-4 font-[family-name:var(--font-playfair)] text-xl font-bold text-gold-shimmer">
                        Processing ₹11 Payment &amp; Ticket...
                      </h3>
                      <p className="mt-1 text-xs text-slate-300">
                        Complete the Razorpay checkout to lock in your SLRJ-2027 entry
                      </p>
                      <div className="mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          animate={{ x: ["-100%", "100%"] }}
                          transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                          className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#FFD700] to-transparent"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Multi-step completion progress bar */}
                <div className="mb-6">
                  <div className="flex justify-between font-mono text-[11px] text-yellow-200 mb-1.5">
                    <span>ENTRY PROGRESS</span>
                    <motion.span
                      key={formProgress}
                      initial={{ scale: 1.2, color: "#FFD700" }}
                      animate={{ scale: 1, color: "#fef08a" }}
                      transition={{ duration: 0.2 }}
                    >
                      {formProgress}%
                    </motion.span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden p-[1px]">
                    <motion.div
                      animate={{ width: `${formProgress}%` }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#FFD700] via-pink-400 to-[#F5B301] shadow-[0_0_12px_rgba(255,215,0,0.65)]"
                    />
                  </div>
                </div>

                <div className="mb-6 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD700]/45 bg-[#FFD700]/10 px-3 py-0.5 font-mono text-[11px] font-bold text-[#FFD700] mb-2">
                    ENTRY FEE: ₹11 (UPI / CARD / NETBANKING)
                  </span>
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
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
                        >
                          {error}
                        </motion.div>
                      )}
                    </AnimatePresence>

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
                      ].map((f, idx) => (
                        <motion.div
                          key={f.key}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.35, delay: idx * 0.06 }}
                          className="relative"
                        >
                          <label className="block text-xs font-mono text-slate-300 mb-1">{f.label}</label>
                          <div className="relative">
                            <input
                              suppressHydrationWarning
                              required
                              type={f.type}
                              placeholder={f.ph}
                              value={form[f.key]}
                              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                              className={`${inputClass} ${
                                f.valid ? "border-emerald-400/50 pr-9" : ""
                              }`}
                            />
                            <AnimatePresence>
                              {f.valid && (
                                <motion.span
                                  initial={{ scale: 0, rotate: -30, opacity: 0 }}
                                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                  exit={{ scale: 0, opacity: 0 }}
                                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                                  className="absolute right-3 top-3.5 text-emerald-400"
                                >
                                  <Check className="h-4 w-4" />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: 0.25 }}
                      className="rounded-xl border border-yellow-400/20 bg-black/30 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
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
                        className="w-24 rounded-lg border border-yellow-400/30 bg-[#070b22] px-3 py-1.5 text-sm text-white text-center focus:border-yellow-400 focus:outline-none transition"
                      />
                    </motion.div>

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

                    <motion.button
                      suppressHydrationWarning
                      whileHover={submitting ? undefined : { scale: 1.015, y: -1 }}
                      whileTap={submitting ? undefined : { scale: 0.985 }}
                      type="submit"
                      disabled={submitting}
                      className="btn-gold-shine inline-flex w-full items-center justify-center gap-2 rounded-xl py-4 text-xs font-bold uppercase tracking-[0.2em]"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>OPENING RAZORPAY CHECKOUT...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>PAY ₹11 &amp; GET LUCKY DRAW COUPON</span>
                        </>
                      )}
                    </motion.button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* FAQ */}
        <GoldenTicketFaq
          formattedDrawDate={formattedDrawDate}
          prizeFirst={campaign?.prizeFirst}
          prizeSecond={campaign?.prizeSecond}
          prizeThird={campaign?.prizeThird}
        />
      </main>
      )}

      <Footer />
    </div>
  );
}
