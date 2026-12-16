"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Sparkles } from "lucide-react";

export type ShufflePhase = "mixing" | "accelerating" | "slowmo";

interface GoldenTicketShuffleStageProps {
  phase: ShufflePhase;
  tierColor: string;
  tierLabel: string;
  winningLabel: string;
  muted?: boolean;
  reducedMotion?: boolean;
  onStatusChange?: (status: string) => void;
}

const CARD_COUNT = 16;

function randJitter(range: number): number {
  return (Math.random() - 0.5) * 2 * range;
}

export function GoldenTicketShuffleStage({
  phase,
  tierColor,
  tierLabel,
  winningLabel,
  muted = false,
  reducedMotion = false,
  onStatusChange,
}: GoldenTicketShuffleStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const winCardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const playFlick = (pitch = 900, vol = 0.045) => {
    if (mutedRef.current || typeof window === "undefined") return;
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
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.032);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.036);
    } catch {
      // ignore audio errors
    }
  };

  // Run the 7-step realistic 6-second shuffle once when entering "mixing",
  // and flip the winning card when entering "slowmo".
  useEffect(() => {
    const container = deckRef.current;
    if (!container) return;
    const cardEls = Array.from(container.querySelectorAll<HTMLElement>("[data-shuffle-card]"));
    if (cardEls.length === 0) return;

    if (reducedMotion) {
      cardEls.forEach((el, i) => {
        gsap.set(el, {
          x: (i - CARD_COUNT / 2) * 8,
          y: 0,
          z: i * 1.5,
          rotationZ: (i - CARD_COUNT / 2) * 1.2,
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          opacity: phase === "slowmo" ? 0.45 : 1,
        });
      });
      if (winCardRef.current) {
        gsap.set(winCardRef.current, {
          opacity: phase === "slowmo" ? 1 : 0,
          y: phase === "slowmo" ? -28 : 0,
          rotationY: phase === "slowmo" ? 180 : 0,
          scale: phase === "slowmo" ? 1.08 : 0.9,
        });
      }
      return;
    }

    if (phase === "mixing") {
      gsap.killTweensOf(cardEls);
      if (winCardRef.current) {
        gsap.killTweensOf(winCardRef.current);
        gsap.set(winCardRef.current, { opacity: 0, x: 0, y: 0, z: 0, rotationY: 0, scale: 0.95 });
      }

      // Start fanned out so Step 1 (Gather) is visible
      cardEls.forEach((el, i) => {
        const fanAngle = (i - (CARD_COUNT - 1) / 2) * 4.5 + randJitter(2);
        gsap.set(el, {
          x: (i - (CARD_COUNT - 1) / 2) * 18,
          y: Math.abs(i - (CARD_COUNT - 1) / 2) * 2.5,
          z: i * 1.2,
          rotationZ: fanAngle,
          rotationX: 12,
          rotationY: 0,
          scale: 1,
          opacity: 1,
        });
      });

      const tl = gsap.timeline();

      // 1. GATHER (0.0s -> 0.75s): fanned cards slide into one stack, slightly offset
      tl.call(() => onStatusChange?.("Gathering Tickets..."))
        .to(cardEls, {
          x: (i) => (i - CARD_COUNT / 2) * 0.9 + randJitter(1.5),
          y: (i) => -i * 1.2,
          z: (i) => i * 1.4,
          rotationZ: () => randJitter(2.2),
          rotationX: 14,
          duration: 0.72,
          stagger: { each: 0.018, from: "edges" },
          ease: "back.out(1.3)",
        });

      // 2. CUT (0.75s -> 1.45s): deck splits into two halves that lift and tilt
      const leftHalf = cardEls.slice(0, CARD_COUNT / 2);
      const rightHalf = cardEls.slice(CARD_COUNT / 2);

      tl.call(() => onStatusChange?.("Cutting Deck..."))
        .to(leftHalf, {
          x: -115,
          y: -26,
          z: 36,
          rotationZ: -12 + randJitter(2.5),
          rotationY: 14,
          duration: 0.55,
          ease: "power2.inOut",
        })
        .to(
          rightHalf,
          {
            x: 115,
            y: -26,
            z: 36,
            rotationZ: 12 + randJitter(2.5),
            rotationY: -14,
            duration: 0.55,
            ease: "power2.inOut",
          },
          "<"
        );

      // 3. RIFFLE (1.45s -> 2.85s): cards from both halves drop and interleave one by one, bending slightly
      tl.call(() => onStatusChange?.("Riffle Shuffling Tickets..."));
      for (let step = 0; step < CARD_COUNT / 2; step++) {
        const lCard = leftHalf[step];
        const rCard = rightHalf[step];
        const jitterA = randJitter(0.035);
        const jitterB = randJitter(0.035);

        tl.to(
          lCard,
          {
            x: () => randJitter(4),
            y: -(step * 2) * 1.1,
            z: step * 2 * 1.5,
            rotationZ: () => randJitter(3),
            rotationY: 0,
            rotationX: 22,
            duration: 0.16,
            ease: "power2.in",
            onStart: () => playFlick(760 + step * 30, 0.04),
          },
          1.45 + step * 0.14 + jitterA
        ).to(
          rCard,
          {
            x: () => randJitter(4),
            y: -(step * 2 + 1) * 1.1,
            z: (step * 2 + 1) * 1.5,
            rotationZ: () => randJitter(3),
            rotationY: 0,
            rotationX: 22,
            duration: 0.16,
            ease: "power2.in",
            onStart: () => playFlick(860 + step * 30, 0.04),
          },
          1.52 + step * 0.14 + jitterB
        );
      }

      // 4. BRIDGE (2.85s -> 3.65s): deck arches upward and cascades flat
      tl.call(() => onStatusChange?.("Bridging Deck..."))
        .to(cardEls, {
          y: -48,
          z: 48,
          rotationX: 34,
          rotationZ: (i) => (i - CARD_COUNT / 2) * 1.4,
          duration: 0.36,
          stagger: 0.015,
          ease: "power2.out",
        })
        .to(cardEls, {
          y: (i) => -i * 1.2,
          z: (i) => i * 1.4,
          rotationX: 12,
          rotationZ: () => randJitter(2),
          duration: 0.38,
          stagger: { each: 0.018, from: "end" },
          ease: "power2.inOut",
        });

      // 5. OVERHAND (3.65s -> 4.95s): two small packet shuffles, getting faster
      const topPacket = cardEls.slice(CARD_COUNT - 6);
      tl.call(() => onStatusChange?.("Overhand Shuffle..."))
        .to(topPacket, {
          x: 110,
          y: -38,
          z: 50,
          rotationZ: 10,
          duration: 0.28,
          ease: "power2.out",
          onStart: () => playFlick(650, 0.05),
        })
        .to(topPacket, {
          x: 0,
          y: -4,
          z: 8,
          rotationZ: () => randJitter(2.5),
          duration: 0.26,
          ease: "power2.inOut",
        })
        .to(topPacket, {
          x: -105,
          y: -34,
          z: 52,
          rotationZ: -9,
          duration: 0.2,
          ease: "power2.out",
          onStart: () => playFlick(720, 0.05),
        })
        .to(topPacket, {
          x: 0,
          y: (i) => -(CARD_COUNT - 6 + i) * 1.2,
          z: (i) => (CARD_COUNT - 6 + i) * 1.4,
          rotationZ: () => randJitter(2),
          duration: 0.18,
          ease: "power2.inOut",
        });

      // 6. SQUARE (4.95s -> 5.5s): deck taps twice on the table and settles
      tl.call(() => onStatusChange?.("Squaring Deck..."))
        .to(cardEls, {
          x: 0,
          y: 6,
          rotationZ: 0,
          rotationX: 10,
          duration: 0.12,
          ease: "power2.in",
          onComplete: () => playFlick(320, 0.07),
        })
        .to(cardEls, {
          y: -6,
          duration: 0.1,
          ease: "power1.out",
        })
        .to(cardEls, {
          y: 4,
          duration: 0.11,
          ease: "power2.in",
          onComplete: () => playFlick(300, 0.07),
        })
        .to(cardEls, {
          y: (i) => -i * 1.2,
          duration: 0.14,
          ease: "back.out(1.4)",
        });

      // 7. SPREAD (5.5s -> 6.2s): cards fan out in a smooth arc, waiting for the draw
      tl.call(() => onStatusChange?.("Spreading Golden Tickets...")).to(cardEls, {
        x: (i) => (i - (CARD_COUNT - 1) / 2) * 21 + randJitter(2),
        y: (i) => Math.abs(i - (CARD_COUNT - 1) / 2) * 3.2 - 6,
        z: (i) => i * 2,
        rotationZ: (i) => (i - (CARD_COUNT - 1) / 2) * 4.2 + randJitter(2.5),
        rotationX: 8,
        duration: 0.65,
        stagger: 0.015,
        ease: "power3.out",
      });

      // Subtle moving gold sheen across the cards
      if (sheenRef.current) {
        gsap.fromTo(
          sheenRef.current,
          { x: "-130%" },
          { x: "160%", duration: 2.2, repeat: -1, ease: "sine.inOut" }
        );
      }

      return () => {
        tl.kill();
      };
    }

    if (phase === "slowmo") {
      // Winning card slides forward, lifts, and flips 180deg to show its coupon number
      onStatusChange?.("Drawing Winning Golden Ticket...");
      cardEls.forEach((el, i) => {
        gsap.to(el, {
          opacity: 0.35,
          y: (i) => Math.abs(i - (CARD_COUNT - 1) / 2) * 3.2 + 12,
          duration: 0.7,
          ease: "power2.out",
        });
      });

      if (winCardRef.current) {
        const wtl = gsap.timeline();
        wtl
          .fromTo(
            winCardRef.current,
            { opacity: 0, x: 0, y: 0, z: 30, scale: 0.92, rotationY: 0, rotationZ: -3 },
            {
              opacity: 1,
              y: 34,
              z: 90,
              scale: 1.08,
              rotationZ: 0,
              duration: 0.65,
              ease: "power3.out",
              onStart: () => playFlick(960, 0.08),
            }
          )
          .to(winCardRef.current, {
            y: -18,
            z: 120,
            scale: 1.15,
            rotationY: 180,
            duration: 0.85,
            ease: "back.out(1.3)",
          });

        return () => {
          wtl.kill();
        };
      }
    }
  }, [phase, reducedMotion, onStatusChange]);

  return (
    <div
      ref={stageRef}
      className="relative flex h-[300px] sm:h-[340px] w-full max-w-2xl items-center justify-center overflow-visible"
      style={{ perspective: "1300px" }}
    >
      {/* Dark table surface with gold and purple spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 h-44 w-[95%] rounded-[100%] opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse at 42% 50%, rgba(255, 215, 0, 0.22), transparent 55%), radial-gradient(ellipse at 62% 55%, rgba(166, 61, 255, 0.24), transparent 60%)",
        }}
      />

      {/* Deck Container */}
      <div
        ref={deckRef}
        className="relative flex items-center justify-center w-[250px] h-[142px] sm:w-[290px] sm:h-[162px]"
        style={{ transformStyle: "preserve-3d" }}
      >
        {Array.from({ length: CARD_COUNT }).map((_, idx) => (
          <div
            key={idx}
            data-shuffle-card
            className="absolute inset-0 rounded-2xl border-2 border-[#FFD700]/85 bg-gradient-to-br from-[#0b132e] via-[#011842] to-[#320342] p-3 flex items-center justify-center overflow-hidden will-change-transform"
            style={{
              boxShadow:
                "0 14px 28px -8px rgba(0, 0, 0, 0.88), 0 3px 0 0 rgba(245, 179, 1, 0.65)",
            }}
          >
            {/* Moving gold edge highlight */}
            {idx === CARD_COUNT - 1 && !reducedMotion && (
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFD700]/25 to-transparent"
              />
            )}

            {/* Dashed inner frame */}
            <div className="h-full w-full rounded-xl border border-dashed border-[#FFD700]/45 flex flex-col items-center justify-center gap-1.5">
              <img
                src="/slrj-logo.png"
                alt="SLRJ Digital"
                className="h-8 sm:h-9 w-auto object-contain opacity-95 drop-shadow-[0_0_10px_rgba(255,215,0,0.45)]"
              />
              <span className="font-mono text-[9px] font-bold tracking-[0.26em] text-[#FFD700]/90 uppercase">
                NEW YEAR 2027
              </span>
            </div>

            {/* Side notches */}
            <span
              aria-hidden="true"
              className="absolute -left-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black border-r border-[#FFD700]/60"
            />
            <span
              aria-hidden="true"
              className="absolute -right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black border-l border-[#FFD700]/60"
            />
          </div>
        ))}

        {/* Winning Card that slides forward, lifts, and flips 180° */}
        <div
          ref={winCardRef}
          className="absolute inset-0 z-40 will-change-transform"
          style={{ opacity: 0, transformStyle: "preserve-3d" }}
        >
          {/* Back of Winning Card (rotationY = 0) */}
          <div
            className="absolute inset-0 rounded-2xl border-2 border-[#FFD700] bg-gradient-to-br from-[#0b132e] via-[#011842] to-[#320342] p-3 flex items-center justify-center overflow-hidden"
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          >
            <div className="h-full w-full rounded-xl border border-dashed border-[#FFD700]/55 flex flex-col items-center justify-center gap-1.5">
              <img src="/slrj-logo.png" alt="SLRJ Digital" className="h-8 sm:h-9 w-auto object-contain" />
              <span className="font-mono text-[9px] font-bold tracking-[0.26em] text-[#FFD700] uppercase">
                NEW YEAR 2027
              </span>
            </div>
            <span aria-hidden="true" className="absolute -left-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black border-r border-[#FFD700]/60" />
            <span aria-hidden="true" className="absolute -right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black border-l border-[#FFD700]/60" />
          </div>

          {/* Front of Winning Card (rotationY = 180) */}
          <div
            className="absolute inset-0 rounded-2xl border-2 bg-gradient-to-br from-[#FFD700] via-[#fff2a6] to-[#f5b301] p-4 text-[#080d1c] flex flex-col justify-between overflow-hidden"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              borderColor: tierColor,
              boxShadow: `0 0 60px -6px ${tierColor}`,
            }}
          >
            <span aria-hidden="true" className="absolute -left-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black" />
            <span aria-hidden="true" className="absolute -right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black" />

            <div className="flex items-center justify-between border-b border-dashed border-[#080d1c]/30 pb-1.5">
              <span className="font-mono text-[10px] font-extrabold tracking-widest">
                {tierLabel}
              </span>
              <Sparkles className="h-4 w-4 text-[#080d1c]" />
            </div>

            <div className="text-center">
              <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#080d1c]/70">
                WINNING TICKET
              </div>
              <div className="font-mono text-base sm:text-lg font-extrabold tracking-widest text-[#080d1c]">
                {winningLabel}
              </div>
            </div>

            <div className="text-center font-mono text-[9px] font-bold uppercase tracking-widest text-[#080d1c]/80">
              SLRJ DIGITAL · 2027
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
