"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Sparkles, Ticket } from "lucide-react";

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  num: number;
  palette: "gold" | "white" | "pink";
}

export function LuckyDrawBallMachine({ playerCount }: { playerCount: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boostUntilRef = useRef<number>(0);
  const ballsRef = useRef<Ball[]>([]);
  const prevCountRef = useRef<number>(playerCount);

  const [reducedOrLowPower, setReducedOrLowPower] = useState(false);
  const [poppedCoupon, setPoppedCoupon] = useState<string | null>(null);

  const triggerShake = () => {
    boostUntilRef.current = performance.now() + 1400;
  };

  useEffect(() => {
    if (playerCount > prevCountRef.current && ballsRef.current.length > 0) {
      const idx = ballsRef.current.length + 1;
      ballsRef.current.push({
        x: 130,
        y: 30,
        vx: (Math.random() - 0.5) * 4,
        vy: 4,
        r: 11,
        num: idx,
        palette: "gold",
      });
      if (ballsRef.current.length > 40) ballsRef.current.shift();
      triggerShake();
    }
    prevCountRef.current = playerCount;
  }, [playerCount]);

  useEffect(() => {
    if (reducedOrLowPower) return;
    const id = setInterval(() => {
      const sampleNum = String(Math.floor(Math.random() * Math.max(12, playerCount)) + 1).padStart(5, "0");
      setPoppedCoupon(`SLRJ-2027-${sampleNum}`);
      triggerShake();
      confetti({
        particleCount: 18,
        spread: 45,
        origin: { y: 0.52 },
        colors: ["#FFD700", "#FFB300", "#FFFDF5", "#F472B6"],
      });
      setTimeout(() => setPoppedCoupon(null), 3000);
    }, 7000);
    return () => clearInterval(id);
  }, [playerCount, reducedOrLowPower]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lowCores = typeof navigator !== "undefined" && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2;
    if (mq.matches || lowCores) {
      setReducedOrLowPower(true);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 272;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const globeR = 122;
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 14 : 35;

    const palettes: ("gold" | "white" | "pink")[] = ["gold", "gold", "white", "pink"];
    ballsRef.current = Array.from({ length: count }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (globeR - 22);
      const speed = 2.4 + Math.random() * 2.2;
      const dir = Math.random() * Math.PI * 2;
      return {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed,
        r: isMobile ? 12 : 10.5,
        num: i + 1,
        palette: palettes[i % palettes.length],
      };
    });

    const drawBall = (b: Ball) => {
      const grad = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
      if (b.palette === "gold") {
        grad.addColorStop(0, "#FFFDF0");
        grad.addColorStop(0.35, "#FFD700");
        grad.addColorStop(1, "#FFB300");
      } else if (b.palette === "white") {
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.65, "#FFF5D6");
        grad.addColorStop(1, "#FDE047");
      } else {
        grad.addColorStop(0, "#FFF0F7");
        grad.addColorStop(0.45, "#F472B6");
        grad.addColorStop(1, "#DB2777");
      }

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.fillStyle = "#080D1C";
      ctx.font = "bold 8px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(b.num).padStart(2, "0"), b.x, b.y + 0.5);
    };

    if (mq.matches || lowCores) {
      ctx.clearRect(0, 0, size, size);
      for (const b of ballsRef.current) drawBall(b);
      return;
    }

    let animId = 0;
    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      const balls = ballsRef.current;
      const isBoosted = now < boostUntilRef.current;

      ctx.clearRect(0, 0, size, size);

      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];

        // Continuous full-height air-blower swirl (balls never settle at the bottom)
        const dxCenter = b.x - cx;
        const dyCenter = b.y - cy;
        // Tangential swirl + upward jet in center column
        b.vx += (-dyCenter * 0.0022) + (Math.random() - 0.5) * (isBoosted ? 0.9 : 0.25);
        b.vy += (dxCenter * 0.0022) + 0.035;

        // Strong upward jet from bottom half so balls constantly rise to the top
        if (b.y > cy - 10) {
          b.vy -= isBoosted ? 0.55 : 0.28;
        }

        // Maintain lively minimum circulation speed
        const spd = Math.hypot(b.vx, b.vy);
        const minSpd = isBoosted ? 4.2 : 2.1;
        const maxSpd = isBoosted ? 7.8 : 4.8;
        if (spd < minSpd && spd > 0.01) {
          b.vx = (b.vx / spd) * minSpd;
          b.vy = (b.vy / spd) * minSpd;
        } else if (spd > maxSpd) {
          b.vx = (b.vx / spd) * maxSpd;
          b.vy = (b.vy / spd) * maxSpd;
        }

        b.x += b.vx;
        b.y += b.vy;

        // Circular globe boundary
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.hypot(dx, dy);
        const maxDist = globeR - b.r - 2;
        if (dist > maxDist && dist > 0) {
          const nx = dx / dist;
          const ny = dy / dist;
          b.x = cx + nx * maxDist;
          b.y = cy + ny * maxDist;
          const dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * 0.92;
          b.vy = (b.vy - 2 * dot * ny) * 0.92;
        }
      }

      // Elastic ball-to-ball collisions
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
          if (dist < minDist && dist > 0.01) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const imp = dvx * nx + dvy * ny;
            if (imp > 0) {
              a.vx -= imp * nx * 0.92;
              a.vy -= imp * ny * 0.92;
              b.vx += imp * nx * 0.92;
              b.vy += imp * ny * 0.92;
            }
          }
        }
      }

      for (const b of balls) drawBall(b);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div
      onMouseEnter={triggerShake}
      onClick={triggerShake}
      className="relative mx-auto flex flex-col items-center cursor-pointer select-none"
      title="Tap or hover to spin the balls!"
    >
      {/* Brighter Golden Halo Behind Globe */}
      <div
        className="pointer-events-none absolute top-2 h-72 w-72 rounded-full blur-2xl opacity-75"
        style={{
          background:
            "radial-gradient(circle, rgba(255,215,0,0.72) 0%, rgba(255,179,0,0.3) 50%, transparent 75%)",
        }}
      />

      {/* Orbiting Sparkles */}
      {!reducedOrLowPower && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute top-1 h-[282px] w-[282px]"
        >
          <Sparkles className="absolute -top-2 left-1/2 h-4 w-4 text-yellow-200 drop-shadow-[0_0_8px_#FFD700]" />
          <Sparkles className="absolute bottom-4 left-3 h-3.5 w-3.5 text-pink-300" />
          <Sparkles className="absolute top-1/2 -right-2 h-4 w-4 text-white" />
        </motion.div>
      )}

      {/* Floating Glass Globe */}
      <motion.div
        animate={reducedOrLowPower ? {} : { y: [0, -8, 0] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex flex-col items-center"
      >
        <div className="relative h-[272px] w-[272px] rounded-full border-2 border-yellow-200/90 bg-gradient-to-br from-white/25 via-[#16224a]/35 to-[#080D1C]/75 shadow-[inset_0_0_42px_rgba(255,215,0,0.45),0_0_52px_rgba(255,215,0,0.42)] overflow-hidden backdrop-blur-sm">
          <canvas ref={canvasRef} className="h-[272px] w-[272px]" />

          {/* Stronger Glass Reflection Highlights */}
          <div className="pointer-events-none absolute top-3 left-6 h-24 w-44 -rotate-12 rounded-full bg-gradient-to-b from-white/50 via-white/15 to-transparent blur-[1px]" />
          <div className="pointer-events-none absolute top-8 left-10 h-6 w-14 -rotate-12 rounded-full bg-white/60 blur-[1px]" />
          <div className="pointer-events-none absolute bottom-4 right-8 h-7 w-24 rotate-12 rounded-full bg-white/20 blur-[2px]" />
        </div>

        {/* Gold Metallic Base & Bottom Chute */}
        <div className="relative -mt-3 flex flex-col items-center z-10">
          <div className="h-5 w-36 rounded-t-xl bg-gradient-to-r from-[#FFB300] via-[#FFF6C2] to-[#FFB300] border border-yellow-200/90 shadow-md" />
          <div className="h-6 w-52 rounded-2xl bg-gradient-to-r from-[#E09F00] via-[#FFD700] to-[#E09F00] border border-yellow-100/90 shadow-[0_12px_30px_rgba(255,215,0,0.5)] flex items-center justify-center">
            <div className="h-3 w-14 rounded-full bg-[#080D1C] border border-yellow-300/75" />
          </div>
        </div>
      </motion.div>

      {/* Popped Sample Coupon Ticket */}
      <AnimatePresence>
        {poppedCoupon && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.75 }}
            animate={{ opacity: 1, y: 6, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.85 }}
            transition={{ duration: 0.45 }}
            className="mt-2 inline-flex items-center gap-2 rounded-xl border border-yellow-200 bg-gradient-to-r from-[#FFD700] to-[#FFB300] px-4 py-2 text-[#080D1C] shadow-[0_0_28px_rgba(255,215,0,0.8)]"
          >
            <Ticket className="h-4 w-4" />
            <span className="font-mono text-xs font-extrabold tracking-wider">{poppedCoupon}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
