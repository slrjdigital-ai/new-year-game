"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import confetti from "canvas-confetti";
import {
  Award,
  Check,
  Crown,
  FastForward,
  Monitor,
  RotateCcw,
  Share2,
  Smartphone,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  GoldenTicketShuffleStage,
  type ShufflePhase,
} from "@/components/GoldenTicketShuffleStage";

export interface PresentationWinner {
  rank: 1 | 2 | 3;
  couponNumber: string;
  maskedName: string;
  city: string;
  prizeTitle: string;
}

interface LuckyDrawPresentationProps {
  open: boolean;
  onClose: () => void;
  winners: PresentationWinner[];
  totalTickets: number;
  isRehearsal: boolean;
  ticketNumbers?: string[];
}

type Stage = "opening" | "drawing" | "reveal" | "podium";

const REVEAL_ORDER: Array<3 | 2 | 1> = [3, 2, 1];
const REEL_CHARS = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const TIER_META: Record<
  1 | 2 | 3,
  {
    label: string;
    tierName: string;
    shortPrize: string;
    hex: string;
    border: string;
    badge: string;
    glow: string;
    confettiColors: string[];
  }
> = {
  3: {
    label: "3RD PLACE",
    tierName: "Bronze Start",
    shortPrize: "25% off + 1 month free maintenance",
    hex: "#cd7f32",
    border: "border-amber-500/75",
    badge: "bg-amber-500/20 text-amber-200 border-amber-400/55",
    glow: "shadow-[0_0_65px_-10px_rgba(205,127,50,0.75)]",
    confettiColors: ["#cd7f32", "#d97706", "#f59e0b", "#fef3c7"],
  },
  2: {
    label: "2ND PLACE",
    tierName: "Silver Growth",
    shortPrize: "35% off + 2 months free maintenance",
    hex: "#e2e8f0",
    border: "border-slate-300/80",
    badge: "bg-slate-300/20 text-slate-100 border-slate-300/60",
    glow: "shadow-[0_0_75px_-10px_rgba(226,232,240,0.75)]",
    confettiColors: ["#ffffff", "#e2e8f0", "#cbd5e1", "#94a3b8"],
  },
  1: {
    label: "1ST PLACE",
    tierName: "Gold Launch",
    shortPrize: "50% off + 3 months free maintenance",
    hex: "#ffd700",
    border: "border-[#FFD700]",
    badge: "bg-[#FFD700]/25 text-[#FFD700] border-[#FFD700]/80",
    glow: "shadow-[0_0_95px_-6px_rgba(255,215,0,0.9)]",
    confettiColors: ["#FFD700", "#F5B301", "#FFF7CC", "#FFFFFF", "#C084FC"],
  },
};

export function LuckyDrawPresentation({
  open,
  onClose,
  winners,
  totalTickets,
  isRehearsal,
  ticketNumbers,
}: LuckyDrawPresentationProps) {
  const [stage, setStage] = useState<Stage>("opening");
  const [revealStep, setRevealStep] = useState(0); // 0 -> 3rd, 1 -> 2nd, 2 -> 1st
  const [drumPhase, setDrumPhase] = useState<ShufflePhase>("mixing");
  const [shuffleStatus, setShuffleStatus] = useState("Shuffling Golden Tickets...");
  const [openingNum, setOpeningNum] = useState<number | null>(null);
  const [counterDisplay, setCounterDisplay] = useState(0);
  const [lockedDigits, setLockedDigits] = useState(0);
  const [reelTick, setReelTick] = useState(0);
  const [showIdentity, setShowIdentity] = useState(false);
  const [showPrizeBadge, setShowPrizeBadge] = useState(false);
  const [showCrown, setShowCrown] = useState(false);
  const [showCoins, setShowCoins] = useState(false);
  const [screenDim, setScreenDim] = useState(false);
  const [flashLight, setFlashLight] = useState(false);
  const [canDrawNext, setCanDrawNext] = useState(false);

  const [muted, setMuted] = useState(false);
  const [lowPower2D, setLowPower2D] = useState(false);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const shockwaveRef = useRef<HTMLDivElement | null>(null);
  const ticketRef = useRef<HTMLDivElement | null>(null);
  const streakRef = useRef<HTMLDivElement | null>(null);
  const crownRef = useRef<HTMLDivElement | null>(null);
  const podiumRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    timersRef.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Auto-detect weak mobile or prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weakPhone =
      window.innerWidth < 768 &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;
    setLowPower2D(reduced || weakPhone);
  }, []);

  const playTone = useCallback(
    (freq: number, dur = 0.1, type: OscillatorType = "sine", vol = 0.08) => {
      if (muted || typeof window === "undefined") return;
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtor();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch {
        // ignore audio errors
      }
    },
    [muted]
  );

  const playHeartbeat = useCallback(() => {
    playTone(68, 0.16, "sine", 0.22);
    addTimeout(() => playTone(58, 0.2, "sine", 0.18), 190);
  }, [playTone, addTimeout]);

  const triggerShake = useCallback(
    (intensity = 6) => {
      if (lowPower2D || !stageRef.current) return;
      gsap.fromTo(
        stageRef.current,
        { x: -intensity, y: intensity * 0.6 },
        {
          x: 0,
          y: 0,
          duration: 0.22,
          ease: "elastic.out(1, 0.3)",
          clearProps: "transform",
        }
      );
    },
    [lowPower2D]
  );

  const fireEscalationCelebration = useCallback(
    (rank: 1 | 2 | 3) => {
      const colors = TIER_META[rank].confettiColors;
      const mult = lowPower2D ? 0.35 : 1;

      if (rank === 3) {
        confetti({ particleCount: Math.round(80 * mult), spread: 75, origin: { y: 0.58 }, colors });
      } else if (rank === 2) {
        confetti({
          particleCount: Math.round(75 * mult),
          angle: 60,
          spread: 65,
          origin: { x: 0.1, y: 0.6 },
          colors,
        });
        confetti({
          particleCount: Math.round(75 * mult),
          angle: 120,
          spread: 65,
          origin: { x: 0.9, y: 0.6 },
          colors,
        });
      } else {
        // 1st place: gold explosion + multi-burst fireworks
        confetti({ particleCount: Math.round(160 * mult), spread: 105, origin: { y: 0.55 }, colors });
        addTimeout(
          () =>
            confetti({
              particleCount: Math.round(90 * mult),
              angle: 55,
              spread: 80,
              origin: { x: 0.05, y: 0.65 },
              colors,
            }),
          260
        );
        addTimeout(
          () =>
            confetti({
              particleCount: Math.round(90 * mult),
              angle: 125,
              spread: 80,
              origin: { x: 0.95, y: 0.65 },
              colors,
            }),
          420
        );
        addTimeout(
          () =>
            confetti({
              particleCount: Math.round(120 * mult),
              spread: 120,
              origin: { y: 0.3 },
              colors,
            }),
          750
        );
      }
    },
    [lowPower2D, addTimeout]
  );

  const currentRank = REVEAL_ORDER[revealStep] ?? 1;
  const currentWinner = useMemo(
    () => winners.find((w) => w.rank === currentRank) || winners[0],
    [winners, currentRank]
  );

  // OPENING SEQUENCE (6 s)
  const startOpening = useCallback(() => {
    clearAllTimers();
    setStage("opening");
    setRevealStep(0);
    setOpeningNum(null);
    setCounterDisplay(0);
    setLockedDigits(0);
    setShowIdentity(false);
    setShowPrizeBadge(false);
    setShowCrown(false);
    setShowCoins(false);
    setScreenDim(false);
    setFlashLight(false);
    setCanDrawNext(false);

    if (lowPower2D) {
      setCounterDisplay(totalTickets);
      addTimeout(() => setStage("drawing"), 1200);
      return;
    }

    // GSAP Opening Timeline (6s)
    addTimeout(() => {
      if (logoRef.current) {
        gsap.fromTo(
          logoRef.current,
          { scale: 0.3, opacity: 0, filter: "blur(12px)" },
          { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "power3.out" }
        );
      }
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { scale: 1.55, opacity: 0, y: 24 },
          { scale: 1, opacity: 1, y: 0, duration: 0.8, delay: 1.1, ease: "power4.out" }
        );
      }
      const counterObj = { val: 0 };
      gsap.to(counterObj, {
        val: totalTickets,
        duration: 1.6,
        delay: 1.4,
        ease: "power2.out",
        onUpdate: () => setCounterDisplay(Math.round(counterObj.val)),
      });
    }, 40);

    // 3 - 2 - 1 shockwaves at 3.0s, 4.0s, 5.0s -> draw at 6.0s
    [3, 2, 1].forEach((num, idx) => {
      addTimeout(() => {
        setOpeningNum(num);
        playTone(num === 1 ? 880 : 520, 0.16, "triangle", 0.1);
        if (shockwaveRef.current) {
          gsap.fromTo(
            shockwaveRef.current,
            { scale: 0.4, opacity: 0.9 },
            { scale: 2.6, opacity: 0, duration: 0.75, ease: "power2.out" }
          );
        }
      }, 3000 + idx * 950);
    });

    addTimeout(() => {
      setOpeningNum(null);
      setStage("drawing");
    }, 6000);
  }, [clearAllTimers, lowPower2D, totalTickets, addTimeout, playTone]);

  // Trigger opening when modal opens
  useEffect(() => {
    if (open) {
      startOpening();
    } else {
      clearAllTimers();
    }
    return () => clearAllTimers();
  }, [open, startOpening, clearAllTimers]);

  // DRAW SEQUENCE (~7.8s: 6s 7-step shuffle + 1.8s winning card lift & flip -> Reveal)
  useEffect(() => {
    if (!open || stage !== "drawing" || !currentWinner) return;

    setDrumPhase("mixing");
    setShuffleStatus("Gathering Tickets...");
    setLockedDigits(0);
    setShowIdentity(false);
    setShowPrizeBadge(false);
    setShowCrown(false);
    setShowCoins(false);
    setScreenDim(false);
    setCanDrawNext(false);

    if (lowPower2D) {
      const t = addTimeout(() => setStage("reveal"), 1200);
      return () => clearTimeout(t);
    }

    // 6.2s: Spread finishes -> Winning card slides forward, lifts & flips
    const slowmoTimer = addTimeout(() => {
      setDrumPhase("slowmo");
    }, 6250);

    // 7.9s: Flash burst -> Full-screen ticket reveal
    const flashTimer = addTimeout(() => {
      setFlashLight(true);
      playTone(980, 0.2, "triangle", 0.11);
    }, 7900);

    const revealTimer = addTimeout(() => {
      setFlashLight(false);
      setStage("reveal");
    }, 8250);

    return () => {
      clearTimeout(slowmoTimer);
      clearTimeout(flashTimer);
      clearTimeout(revealTimer);
    };
  }, [open, stage, currentWinner, lowPower2D, addTimeout, playTone]);

  // REVEAL SEQUENCE (3D spinning ticket + slot reels + last-digit suspense + escalation)
  useEffect(() => {
    if (!open || stage !== "reveal" || !currentWinner) return;

    const codeLen = currentWinner.couponNumber.length;

    if (lowPower2D) {
      setLockedDigits(codeLen);
      setShowIdentity(true);
      setShowPrizeBadge(true);
      if (currentWinner.rank === 1) setShowCrown(true);
      setCanDrawNext(true);
      fireEscalationCelebration(currentWinner.rank);
      return;
    }

    // 3D ticket spin-in
    if (ticketRef.current) {
      gsap.fromTo(
        ticketRef.current,
        { rotationY: 540, scale: 0.45, opacity: 0 },
        { rotationY: 0, scale: 1, opacity: 1, duration: 1.05, ease: "power3.out" }
      );
    }

    // Fast slot reel spinning ticks
    const reelId = window.setInterval(() => setReelTick((t) => t + 1), 50);
    timersRef.current.push(reelId);

    // Lock digits one by one; last digit takes longer for suspense
    let elapsed = 900;
    for (let i = 1; i <= codeLen; i++) {
      const isLast = i === codeLen;
      elapsed += isLast ? 950 : 155;
      addTimeout(() => {
        setLockedDigits(i);
        triggerShake(isLast ? 11 : 4);
        playTone(isLast ? 880 : 420 + i * 28, isLast ? 0.24 : 0.08, "triangle", isLast ? 0.14 : 0.07);
        if (isLast) clearInterval(reelId);
      }, elapsed);
    }

    // Identity sweep with light streak
    const idDelay = elapsed + 320;
    addTimeout(() => {
      setShowIdentity(true);
      if (streakRef.current) {
        gsap.fromTo(
          streakRef.current,
          { x: "-120%", opacity: 0.9 },
          { x: "140%", opacity: 0, duration: 0.75, ease: "power2.inOut" }
        );
      }
    }, idDelay);

    // Prize badge + Escalation
    const prizeDelay = idDelay + 450;
    addTimeout(() => {
      setShowPrizeBadge(true);
      if (currentWinner.rank === 1) {
        setScreenDim(true);
        playHeartbeat();
        addTimeout(() => playHeartbeat(), 650);
        addTimeout(() => {
          setScreenDim(false);
          setShowCoins(true);
          setShowCrown(true);
          if (crownRef.current) {
            gsap.fromTo(
              crownRef.current,
              { y: -90, scale: 0.4, opacity: 0, rotation: -18 },
              { y: 0, scale: 1, opacity: 1, rotation: 0, duration: 0.75, ease: "bounce.out" }
            );
          }
          playTone(523.25, 0.16, "triangle", 0.12);
          addTimeout(() => playTone(659.25, 0.16, "triangle", 0.12), 140);
          addTimeout(() => playTone(783.99, 0.35, "triangle", 0.14), 280);
          fireEscalationCelebration(1);
          setCanDrawNext(true);
        }, 1250);
      } else {
        fireEscalationCelebration(currentWinner.rank);
        setCanDrawNext(true);
      }
    }, prizeDelay);

    return () => clearInterval(reelId);
  }, [
    open,
    stage,
    currentWinner,
    lowPower2D,
    addTimeout,
    triggerShake,
    playTone,
    playHeartbeat,
    fireEscalationCelebration,
  ]);

  // FINALE PODIUM ANIMATION + FIREWORKS LOOP
  useEffect(() => {
    if (!open || stage !== "podium") return;

    if (!lowPower2D && podiumRef.current) {
      gsap.fromTo(
        podiumRef.current.children,
        { y: 70, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.75, stagger: 0.18, ease: "back.out(1.4)" }
      );
    }

    if (lowPower2D) return;

    fireEscalationCelebration(1);
    const loopId = window.setInterval(() => {
      confetti({
        particleCount: 45,
        spread: 85,
        origin: { x: 0.2 + Math.random() * 0.6, y: 0.25 + Math.random() * 0.25 },
        colors: TIER_META[1].confettiColors,
      });
    }, 2200);
    timersRef.current.push(loopId);

    return () => clearInterval(loopId);
  }, [open, stage, lowPower2D, fireEscalationCelebration]);

  const handleDrawNext = () => {
    clearAllTimers();
    if (revealStep < 2) {
      setRevealStep((s) => s + 1);
      setStage("drawing");
    } else {
      setStage("podium");
    }
  };

  const handleSkip = () => {
    clearAllTimers();
    if (stage === "opening") {
      setStage("drawing");
      return;
    }
    if (stage === "drawing") {
      setFlashLight(false);
      setStage("reveal");
      return;
    }
    if (stage === "reveal" && currentWinner) {
      setLockedDigits(currentWinner.couponNumber.length);
      setShowIdentity(true);
      setShowPrizeBadge(true);
      setScreenDim(false);
      if (currentWinner.rank === 1) {
        setShowCrown(true);
        setShowCoins(true);
      }
      setCanDrawNext(true);
    }
  };

  const handleShare = async () => {
    const sorted = [...winners].sort((a, b) => a.rank - b.rank);
    const lines = sorted.map(
      (w) =>
        `${w.rank === 1 ? "1st (Gold)" : w.rank === 2 ? "2nd (Silver)" : "3rd (Bronze)"}: ${w.couponNumber} — ${w.maskedName} (${w.city})`
    );
    const url =
      typeof window !== "undefined" ? `${window.location.origin}/results` : "https://offer.slrjdigital.in/results";
    const text = `🎉 SLRJ Digital — New Year 2027 Lucky Draw Winners!\n\n${lines.join("\n")}\n\nResults: ${url}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "New Year 2027 Lucky Draw Winners", text });
        return;
      } catch {
        // fallback below
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    }
  };

  if (!open) return null;

  const meta = currentWinner ? TIER_META[currentWinner.rank] : TIER_META[1];
  const podiumOrder = [
    winners.find((w) => w.rank === 2),
    winners.find((w) => w.rank === 1),
    winners.find((w) => w.rank === 3),
  ].filter(Boolean) as PresentationWinner[];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New Year 2027 Lucky Draw Presentation"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-black text-white select-none"
    >
      {/* Sweeping Stage Spotlights */}
      {!lowPower2D && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-24 left-1/4 h-[140%] w-64 -rotate-12 opacity-20 blur-3xl animate-pulse"
            style={{ background: "linear-gradient(180deg, rgba(255,215,0,0.55), transparent 70%)" }}
          />
          <div
            className="absolute -top-24 right-1/4 h-[140%] w-64 rotate-12 opacity-20 blur-3xl animate-pulse"
            style={{ background: "linear-gradient(180deg, rgba(166,61,255,0.55), transparent 70%)" }}
          />
        </div>
      )}

      {/* Dim overlay for 1st place heartbeat suspense */}
      {screenDim && (
        <div className="pointer-events-none fixed inset-0 z-30 bg-black/80 transition-opacity duration-300" />
      )}

      {/* Flash burst when ball bursts into ticket */}
      {flashLight && (
        <div className="pointer-events-none fixed inset-0 z-40 bg-white/85 animate-pulse" />
      )}

      {/* Falling Gold Coins for 1st place */}
      {showCoins && !lowPower2D && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="absolute -top-8 h-6 w-6 rounded-full border-2 border-yellow-200 bg-gradient-to-br from-[#FFD700] to-[#b45309] shadow-[0_0_12px_rgba(255,215,0,0.8)] animate-bounce"
              style={{
                left: `${5 + ((i * 6.1) % 90)}%`,
                animationDuration: `${1.2 + (i % 4) * 0.35}s`,
                animationDelay: `${(i % 5) * 0.15}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Top Controls Bar */}
      <header className="relative z-40 flex flex-wrap items-center justify-between gap-2 border-b border-yellow-400/20 bg-black/75 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-2.5">
          <img src="/slrj-logo.png" alt="SLRJ Digital" className="h-8 w-auto object-contain" />
          {isRehearsal ? (
            <span className="rounded-full border border-amber-400/60 bg-amber-500/20 px-3 py-1 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-200">
              REHEARSAL MODE · DUMMY TICKETS · SAVES NOTHING
            </span>
          ) : (
            <span className="rounded-full border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-200">
              OFFICIAL LIVE DRAW · {totalTickets} FREE TICKETS
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stage !== "podium" && (
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-200 hover:border-yellow-400/50"
            >
              <FastForward className="h-3.5 w-3.5 text-yellow-300" />
              <span>Skip</span>
            </button>
          )}

          <button
            type="button"
            onClick={startOpening}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-200 hover:border-yellow-400/50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-yellow-300" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={() => setLowPower2D((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-200 hover:border-yellow-400/50"
          >
            {lowPower2D ? (
              <Smartphone className="h-3.5 w-3.5 text-yellow-300" />
            ) : (
              <Monitor className="h-3.5 w-3.5 text-yellow-300" />
            )}
            <span className="hidden sm:inline">{lowPower2D ? "2D Lite" : "3D Full"}</span>
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-200 hover:border-yellow-400/50"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 text-red-300" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-300" />}
            <span className="hidden sm:inline">{muted ? "Muted" : "Sound"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-red-200 hover:bg-red-500/25"
          >
            <X className="h-3.5 w-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Main Presentation Stage */}
      <main
        ref={stageRef}
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 max-w-5xl mx-auto w-full"
      >
        {/* 1. OPENING */}
        {stage === "opening" && (
          <div className="relative text-center space-y-6 flex flex-col items-center">
            <div ref={logoRef} className="opacity-95">
              <img
                src="/slrj-logo.png"
                alt="SLRJ Digital"
                className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_0_32px_rgba(255,215,0,0.55)]"
              />
            </div>

            <h1
              ref={titleRef}
              className="font-[family-name:var(--font-playfair)] text-4xl sm:text-6xl font-extrabold text-gold-shimmer drop-shadow-[0_0_35px_rgba(255,215,0,0.35)]"
            >
              New Year 2027 Lucky Draw
            </h1>

            <div className="glass-luxury rounded-3xl border border-yellow-400/35 px-8 py-4">
              <div className="font-mono text-xs uppercase tracking-widest text-slate-300">
                Total Registered Tickets
              </div>
              <div className="mt-1 font-[family-name:var(--font-playfair)] text-5xl font-extrabold text-white">
                {counterDisplay}
              </div>
            </div>

            {openingNum !== null && (
              <div className="relative flex items-center justify-center h-28 w-28">
                <div
                  ref={shockwaveRef}
                  className="absolute inset-0 rounded-full border-4 border-yellow-400/80"
                />
                <span className="font-[family-name:var(--font-playfair)] text-7xl font-extrabold text-gold-shimmer">
                  {openingNum}
                </span>
              </div>
            )}
          </div>
        )}

        {/* 2. 3D DRUM DRAW (or 2D Fallback) */}
        {stage === "drawing" && currentWinner && (
          <div className="w-full flex flex-col items-center gap-5 text-center">
            <span className={`inline-flex items-center gap-2 rounded-full border px-4 py-1 font-mono text-xs font-bold uppercase tracking-widest ${meta.badge}`}>
              <Award className="h-4 w-4" />
              <span>
                {meta.label} · {meta.tierName} ({meta.shortPrize})
              </span>
            </span>

            {lowPower2D ? (
              <div className="glass-luxury h-56 w-56 rounded-full border-4 border-yellow-400/60 flex items-center justify-center animate-pulse">
                <Sparkles className="h-12 w-12 text-yellow-300" />
              </div>
            ) : (
              <GoldenTicketShuffleStage
                phase={drumPhase}
                tierColor={meta.hex}
                tierLabel={meta.label}
                winningLabel={currentWinner.couponNumber}
                muted={muted}
                reducedMotion={lowPower2D}
                onStatusChange={setShuffleStatus}
              />
            )}

            <div className="font-mono text-xs sm:text-sm uppercase tracking-[0.25em] text-yellow-300">
              {shuffleStatus}
            </div>
          </div>
        )}

        {/* 3. TICKET REVEAL */}
        {stage === "reveal" && currentWinner && (
          <div className="w-full max-w-2xl flex flex-col items-center gap-6 text-center" style={{ perspective: "1400px" }}>
            <div className="relative w-full">
              {/* Crown drop for 1st place */}
              {currentWinner.rank === 1 && showCrown && (
                <div ref={crownRef} className="mx-auto mb-2 flex justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-yellow-300 bg-yellow-400/20 shadow-[0_0_35px_rgba(255,215,0,0.9)]">
                    <Crown className="h-8 w-8 text-[#FFD700]" />
                  </div>
                </div>
              )}

              <div
                ref={ticketRef}
                className={`glass-luxury relative overflow-hidden rounded-3xl border-2 p-6 sm:p-9 ${meta.border} ${meta.glow}`}
              >
                {/* Sweeping light streak */}
                <div
                  ref={streakRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0"
                />

                <div className="font-mono text-xs uppercase tracking-[0.25em] text-yellow-200/80 mb-4">
                  {meta.label} · {meta.tierName}
                </div>

                {/* Slot-reel digits */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  {currentWinner.couponNumber.split("").map((ch, idx) => {
                    const isLocked = idx < lockedDigits;
                    const displayChar = isLocked
                      ? ch
                      : REEL_CHARS[(reelTick * 5 + idx * 7) % REEL_CHARS.length];
                    return (
                      <span
                        key={idx}
                        className={`inline-flex h-11 w-7 sm:h-14 sm:w-10 items-center justify-center rounded-xl font-mono text-lg sm:text-2xl font-extrabold transition-all ${
                          isLocked
                            ? "border-2 border-[#FFD700] bg-[#FFD700]/20 text-gold-shimmer scale-105 shadow-[0_0_20px_rgba(255,215,0,0.6)]"
                            : "border border-white/15 bg-black/60 text-yellow-200/65"
                        }`}
                      >
                        {displayChar}
                      </span>
                    );
                  })}
                </div>

                {/* Winner Name & City */}
                {showIdentity && (
                  <div className="mt-6 border-t border-white/15 pt-5 space-y-1">
                    <div className="font-[family-name:var(--font-playfair)] text-3xl sm:text-5xl font-extrabold text-white">
                      {currentWinner.maskedName}
                    </div>
                    <div className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-yellow-200">
                      {currentWinner.city}
                    </div>
                  </div>
                )}

                {/* Prize Badge */}
                {showPrizeBadge && (
                  <div className="mt-5">
                    <span className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs font-bold uppercase ${meta.badge}`}>
                      <Trophy className="h-3.5 w-3.5" />
                      <span>{meta.shortPrize}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {canDrawNext && (
              <button
                type="button"
                onClick={handleDrawNext}
                className="btn-gold-shine inline-flex items-center gap-2 rounded-2xl px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-widest"
              >
                <Sparkles className="h-4 w-4" />
                <span>{revealStep < 2 ? "Draw Next" : "Show Final Podium"}</span>
              </button>
            )}
          </div>
        )}

        {/* 4. FINALE PODIUM */}
        {stage === "podium" && (
          <div className="w-full space-y-8 text-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-yellow-400/50 bg-yellow-400/15 px-4 py-1 font-mono text-xs font-bold uppercase tracking-widest text-yellow-200">
                <Crown className="h-4 w-4 text-yellow-300" />
                <span>NEW YEAR 2027 WINNERS PODIUM</span>
              </span>
              <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-5xl font-extrabold text-gold-shimmer">
                Congratulations to Our 3 Winners!
              </h2>
            </div>

            <div ref={podiumRef} className="grid gap-5 items-end md:grid-cols-3">
              {podiumOrder.map((w) => {
                const m = TIER_META[w.rank];
                return (
                  <div
                    key={w.rank}
                    className={`glass-luxury rounded-3xl border-2 p-6 text-center space-y-3 ${m.border} ${
                      w.rank === 1 ? "md:-translate-y-4 py-8 " + m.glow : ""
                    }`}
                  >
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px] font-bold uppercase ${m.badge}`}>
                      {w.rank === 1 ? <Crown className="h-3.5 w-3.5" /> : <Trophy className="h-3.5 w-3.5" />}
                      {m.label} · {m.tierName}
                    </span>

                    <div className="font-mono text-xl sm:text-2xl font-extrabold text-gold-shimmer">
                      {w.couponNumber}
                    </div>

                    <div>
                      <div className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
                        {w.maskedName}
                      </div>
                      <div className="font-mono text-xs text-slate-300 uppercase tracking-wider mt-0.5">
                        {w.city}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-xs text-yellow-200 font-medium">
                      {m.shortPrize}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleShare}
                className="btn-gold-shine inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-xs font-bold uppercase tracking-widest"
              >
                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span>{copied ? "Copied Winners!" : "Share Winners"}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-glass inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-xs font-bold uppercase tracking-wider"
              >
                Back to Admin
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
