'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Ticket } from 'lucide-react';

interface BallMeta {
  num: number;
  fillLight: string;
  fillMid: string;
  fillDark: string;
  stroke: string;
  textColor: string;
}

const BALL_PALETTE = [
  {
    fillLight: '#FFF7B2',
    fillMid: '#FFD700',
    fillDark: '#C98A00',
    stroke: '#8F6000',
    textColor: '#1A1200',
  },
  {
    fillLight: '#FFFFFF',
    fillMid: '#FFFDF5',
    fillDark: '#D8D2C0',
    stroke: '#9E9680',
    textColor: '#0A0F2C',
  },
  {
    fillLight: '#FF9ECF',
    fillMid: '#FF3D9A',
    fillDark: '#B81466',
    stroke: '#7D0943',
    textColor: '#FFFFFF',
  },
  {
    fillLight: '#8CB4FF',
    fillMid: '#2F6BFF',
    fillDark: '#123BA8',
    stroke: '#0A246E',
    textColor: '#FFFFFF',
  },
];

const SAMPLE_COUPONS = [
  'SLRJ-2027-00009',
  'SLRJ-2027-00027',
  'SLRJ-2027-00042',
  'SLRJ-2027-00068',
  'SLRJ-2027-00105',
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  meta: BallMeta
) {
  ctx.save();

  // Radial 3D shading (light from upper-left)
  const grad = ctx.createRadialGradient(
    x - radius * 0.34,
    y - radius * 0.34,
    radius * 0.08,
    x,
    y,
    radius
  );
  grad.addColorStop(0, meta.fillLight);
  grad.addColorStop(0.55, meta.fillMid);
  grad.addColorStop(1, meta.fillDark);

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Thin darker outline for crisp separation
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = meta.stroke;
  ctx.stroke();

  // Rotating printed number
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = meta.textColor;
  ctx.font = `800 ${Math.max(9, Math.round(radius * 0.78))}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(meta.num), 0, 0.5);
  ctx.restore();

  // Fixed specular highlight dot
  ctx.beginPath();
  ctx.ellipse(
    x - radius * 0.36,
    y - radius * 0.36,
    radius * 0.22,
    radius * 0.13,
    -Math.PI / 4,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();

  ctx.restore();
}

export function LuckyDrawBallMachine({ playerCount }: { playerCount: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [drawnCoupon, setDrawnCoupon] = useState<string | null>(null);
  const [isSurging, setIsSurging] = useState(false);

  const surgeUntilRef = useRef<number>(0);
  const prevPlayerCountRef = useRef<number>(playerCount);
  const pendingDropRef = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (playerCount > prevPlayerCountRef.current) {
      pendingDropRef.current += Math.min(
        3,
        playerCount - prevPlayerCountRef.current
      );
      surgeUntilRef.current = performance.now() + 1200;
    }
    prevPlayerCountRef.current = playerCount;
  }, [playerCount]);

  const triggerShake = useCallback(() => {
    if (reducedMotion) return;
    surgeUntilRef.current = performance.now() + 1300;
    setIsSurging(true);
    setTimeout(() => setIsSurging(false), 600);
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const width = isMobile ? 296 : 352;
    const height = isMobile ? 292 : 344;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Enlarged globe (~20% bigger) with minimal empty space above & below
    const globeR = isMobile ? 112 : 134;
    const cx = width / 2;
    const cy = globeR + 14;
    const ballRadius = isMobile ? 12.5 : 14.5;
    const ballCount = isMobile ? 14 : 30;

    // Static fallback for prefers-reduced-motion
    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      drawMachineScene(ctx, width, height, cx, cy, globeR, 0, false, () => {
        for (let i = 0; i < ballCount; i++) {
          const angle = (i / ballCount) * Math.PI * 2;
          const dist = (globeR - ballRadius - 10) * (0.28 + ((i * 37) % 65) / 100);
          const bx = cx + Math.cos(angle) * dist;
          const by = cy + Math.sin(angle) * dist;
          const p = BALL_PALETTE[i % BALL_PALETTE.length];
          drawBall(ctx, bx, by, ballRadius, (i * 0.4) % 1, { num: i + 1, ...p });
        }
      });
      return;
    }

    // Matter.js setup
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 0.65, scale: 0.001 },
      positionIterations: 8,
      velocityIterations: 6,
    });

    // Build circular boundary from 40 static segments
    const wallSegments = 40;
    const wallThickness = 26;
    const wallBodies: Matter.Body[] = [];
    const segLen =
      2 * (globeR + wallThickness / 2) * Math.tan(Math.PI / wallSegments) + 4;

    for (let i = 0; i < wallSegments; i++) {
      const theta = (i / wallSegments) * Math.PI * 2;
      const wx = cx + Math.cos(theta) * (globeR + wallThickness / 2 - 1);
      const wy = cy + Math.sin(theta) * (globeR + wallThickness / 2 - 1);
      const seg = Matter.Bodies.rectangle(wx, wy, wallThickness, segLen, {
        isStatic: true,
        angle: theta,
        restitution: 0.72,
        friction: 0.02,
        frictionStatic: 0.01,
      });
      wallBodies.push(seg);
    }
    Matter.Composite.add(engine.world, wallBodies);

    // Create balls distributed across the interior
    const balls: { body: Matter.Body; meta: BallMeta }[] = [];
    const createBall = (num: number, x: number, y: number) => {
      const palette = BALL_PALETTE[(num - 1) % BALL_PALETTE.length];
      const body = Matter.Bodies.circle(x, y, ballRadius, {
        restitution: 0.75,
        friction: 0.015,
        frictionAir: 0.006,
        density: 0.002,
      });
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 4,
        y: (Math.random() - 0.5) * 4,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);
      Matter.Composite.add(engine.world, body);
      balls.push({ body, meta: { num, ...palette } });
    };

    for (let i = 0; i < ballCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * (globeR - ballRadius - 14);
      createBall(i + 1, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }

    // Animation & draw state
    let isVisible = true;
    let isTabVisible = document.visibilityState === 'visible';
    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    const fixedStep = 1000 / 60;

    let simTime = 0;
    let lastDrawCycle = 0;
    let couponIndex = 0;
    let drawnBallAnim: {
      meta: BallMeta;
      startTime: number;
    } | null = null;
    let ticketTimer: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.08 }
    );
    observer.observe(container);

    const onVisibility = () => {
      isTabVisible = document.visibilityState === 'visible';
      lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const applyAirBlower = (nowMs: number, cyclePos: number) => {
      const isDrawSurge = cyclePos >= 6.0 && cyclePos < 8.0;
      const isTapSurge = nowMs < surgeUntilRef.current;
      const pulse = 0.88 + 0.24 * Math.sin(simTime * 1.6);
      const surgeMult = isDrawSurge || isTapSurge ? 1.85 : 1.0;
      const power = pulse * surgeMult;

      for (const { body } of balls) {
        const dx = body.position.x - cx;
        const dy = body.position.y - cy;

        // Keep balls strictly inside globe radius as a safety guard
        const dist = Math.hypot(dx, dy);
        const maxDist = globeR - ballRadius - 2;
        if (dist > maxDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          Matter.Body.setPosition(body, {
            x: cx + nx * maxDist,
            y: cy + ny * maxDist,
          });
        }

        // Bottom funnel: steer balls from outer bottom toward central air nozzle
        if (dy > globeR * 0.05) {
          Matter.Body.applyForce(body, body.position, {
            x: -dx * 0.000032 * power,
            y: -0.00018 * power,
          });
        }

        // Anti-pile boost: keep balls in bottom 35% continuously lifted into air stream
        if (dy > globeR * 0.35) {
          Matter.Body.applyForce(body, body.position, {
            x: -dx * 0.000024 + (Math.random() - 0.5) * 0.00016,
            y: -0.00058 * power,
          });
        }

        // Central vertical air column: shoot balls up the middle with turbulence
        if (Math.abs(dx) < globeR * 0.55 && dy > -globeR * 0.85) {
          const centerStrength = 1 - Math.abs(dx) / (globeR * 0.6);
          Matter.Body.applyForce(body, body.position, {
            x: (Math.random() - 0.5) * 0.0003 * power,
            y: -0.00115 * centerStrength * power,
          });
        }

        // Top scatter: push outward near the top so balls rain down the sides
        if (dy < -globeR * 0.35) {
          const pushDir = dx >= 0 ? 1 : -1;
          Matter.Body.applyForce(body, body.position, {
            x: pushDir * 0.00016 * power,
            y: 0.00004,
          });
        }

        // Cap maximum velocity for smooth 60fps collisions
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        if (speed > 11) {
          const scale = 11 / speed;
          Matter.Body.setVelocity(body, {
            x: body.velocity.x * scale,
            y: body.velocity.y * scale,
          });
        }
      }
    };

    const triggerDrawMoment = (nowMs: number) => {
      if (balls.length === 0) return;
      const picked = balls[Math.floor(Math.random() * balls.length)];
      drawnBallAnim = {
        meta: picked.meta,
        startTime: nowMs,
      };

      const coupon = SAMPLE_COUPONS[couponIndex % SAMPLE_COUPONS.length];
      couponIndex++;
      setDrawnCoupon(coupon);

      if (ticketTimer) clearTimeout(ticketTimer);
      ticketTimer = setTimeout(() => {
        setDrawnCoupon(null);
      }, 3000);

      // Small golden confetti burst from the machine area
      try {
        const rect = canvas.getBoundingClientRect();
        confetti({
          particleCount: isMobile ? 18 : 28,
          spread: 55,
          startVelocity: 24,
          ticks: 90,
          scalar: 0.85,
          origin: {
            x: (rect.left + rect.width * 0.62) / window.innerWidth,
            y: (rect.top + rect.height * 0.78) / window.innerHeight,
          },
          colors: ['#FFD700', '#FFF3B0', '#FF3D9A', '#2F6BFF'],
          disableForReducedMotion: true,
        });
      } catch {
        // Ignore confetti errors if window isn't focused
      }
    };

    const renderFrame = (nowMs: number) => {
      rafId = requestAnimationFrame(renderFrame);

      if (!isVisible || !isTabVisible) {
        lastTime = nowMs;
        return;
      }

      const dt = Math.min(nowMs - lastTime, 50);
      lastTime = nowMs;
      accumulator += dt;

      // Spawn a new ball if a real player just registered
      if (pendingDropRef.current > 0) {
        pendingDropRef.current--;
        createBall(
          balls.length + 1,
          cx + (Math.random() - 0.5) * 20,
          cy - globeR + ballRadius + 10
        );
      }

      while (accumulator >= fixedStep) {
        simTime += fixedStep / 1000;
        const cyclePos = simTime % 8.0;
        applyAirBlower(nowMs, cyclePos);
        Matter.Engine.update(engine, fixedStep);
        accumulator -= fixedStep;
      }

      // Trigger draw every 8 seconds
      const currentCycle = Math.floor(simTime / 8.0);
      if (currentCycle > lastDrawCycle) {
        lastDrawCycle = currentCycle;
        triggerDrawMoment(nowMs);
      }

      const cyclePos = simTime % 8.0;
      const surgingNow =
        (cyclePos >= 6.0 && cyclePos < 8.0) || nowMs < surgeUntilRef.current;

      ctx.clearRect(0, 0, width, height);

      drawMachineScene(
        ctx,
        width,
        height,
        cx,
        cy,
        globeR,
        simTime,
        surgingNow,
        () => {
          for (const { body, meta } of balls) {
            drawBall(
              ctx,
              body.position.x,
              body.position.y,
              ballRadius,
              body.angle,
              meta
            );
          }
        },
        drawnBallAnim,
        nowMs,
        ballRadius
      );
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      if (ticketTimer) clearTimeout(ticketTimer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative w-full flex flex-col items-center justify-center px-2 pt-1 pb-1 select-none"
    >
      {/* Interactive Canvas */}
      <motion.div
        onClick={triggerShake}
        onMouseEnter={triggerShake}
        animate={
          isSurging && !reducedMotion
            ? { x: [0, -3, 3, -2, 2, 0], rotate: [0, -1, 1, -0.5, 0.5, 0] }
            : { x: 0, rotate: 0 }
        }
        transition={{ duration: 0.45 }}
        className="relative cursor-pointer flex items-center justify-center"
        title="Tap or hover to boost the air blower!"
      >
        <canvas
          ref={canvasRef}
          className="block max-w-full h-auto"
          aria-label="Interactive Lucky Draw Ball Machine"
        />
      </motion.div>

      {/* Dedicated non-overlapping slot below machine for Drawn Coupon Ticket */}
      <div className="relative w-full max-w-[290px] h-12 mt-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {drawnCoupon ? (
            <motion.div
              key={drawnCoupon}
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="w-full rounded-xl bg-gradient-to-r from-[#FFE55C] via-[#FFD700] to-[#F5B301] text-[#0A0F2C] px-4 py-2.5 shadow-[0_0_24px_rgba(255,215,0,0.55)] border border-white/70 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#0A0F2C] shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A0F2C]/80">
                  Sample Draw
                </span>
              </div>
              <span className="font-mono font-extrabold text-sm tracking-wider text-[#0A0F2C]">
                {drawnCoupon}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="idle-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-xs text-yellow-200/70 font-medium"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <span>Tap globe to spin faster · Live draw simulation</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function drawMachineScene(
  ctx: CanvasRenderingContext2D,
  _width: number,
  _height: number,
  cx: number,
  cy: number,
  globeR: number,
  simTime: number,
  surging: boolean,
  drawBallsFn: () => void,
  drawnBallAnim?: { meta: BallMeta; startTime: number } | null,
  nowMs = 0,
  ballRadius = 13
) {
  // 1. Warm golden halo behind the globe
  const haloR = globeR * 1.45;
  const halo = ctx.createRadialGradient(cx, cy, globeR * 0.45, cx, cy, haloR);
  halo.addColorStop(
    0,
    surging ? 'rgba(255, 215, 0, 0.34)' : 'rgba(255, 215, 0, 0.22)'
  );
  halo.addColorStop(0.55, 'rgba(245, 179, 1, 0.09)');
  halo.addColorStop(1, 'rgba(245, 179, 1, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Orbiting sparkles around the globe
  const sparkleCount = 6;
  for (let i = 0; i < sparkleCount; i++) {
    const a = simTime * 0.55 + (i * Math.PI * 2) / sparkleCount;
    const dist = globeR + 14 + Math.sin(simTime * 2 + i) * 4;
    const sx = cx + Math.cos(a) * dist;
    const sy = cy + Math.sin(a) * dist;
    const alpha = 0.45 + 0.45 * Math.sin(simTime * 3 + i * 1.7);
    const size = 2.2 + (i % 2);

    ctx.save();
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(255, 230, 120, ${alpha})`
        : `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Almost-transparent interior tint of the glass globe (NOT grey)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, globeR, 0, Math.PI * 2);
  ctx.clip();

  const glassTint = ctx.createRadialGradient(
    cx - globeR * 0.3,
    cy - globeR * 0.3,
    globeR * 0.1,
    cx,
    cy,
    globeR
  );
  glassTint.addColorStop(0, 'rgba(210, 235, 255, 0.08)');
  glassTint.addColorStop(0.65, 'rgba(255, 230, 150, 0.04)');
  glassTint.addColorStop(1, 'rgba(15, 30, 75, 0.14)');
  ctx.fillStyle = glassTint;
  ctx.fillRect(cx - globeR, cy - globeR, globeR * 2, globeR * 2);

  // Subtle upward air blower stream lines at bottom center
  ctx.strokeStyle = surging
    ? 'rgba(255, 235, 150, 0.32)'
    : 'rgba(255, 235, 150, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    const offset = ((simTime * (surging ? 180 : 95) + i * 25) % 70);
    const sx = cx + i * 14;
    const sy = cy + globeR - 10 - offset;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy - 18);
    ctx.stroke();
  }

  // 4. Physics balls inside the clipped globe
  drawBallsFn();

  // Faint inner rim glow
  const innerRim = ctx.createRadialGradient(
    cx,
    cy,
    globeR * 0.82,
    cx,
    cy,
    globeR
  );
  innerRim.addColorStop(0, 'rgba(255, 215, 0, 0)');
  innerRim.addColorStop(1, 'rgba(255, 225, 130, 0.16)');
  ctx.fillStyle = innerRim;
  ctx.fillRect(cx - globeR, cy - globeR, globeR * 2, globeR * 2);

  ctx.restore();

  // 5. Two soft white curved glass highlights on the upper left
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, globeR - 11, Math.PI * 1.12, Math.PI * 1.38);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, globeR - 19, Math.PI * 1.16, Math.PI * 1.32);
  ctx.stroke();
  ctx.restore();

  // 6. Crisp thin bright gold rim around the globe
  ctx.save();
  const rimGrad = ctx.createLinearGradient(
    cx - globeR,
    cy - globeR,
    cx + globeR,
    cy + globeR
  );
  rimGrad.addColorStop(0, '#FFF3B0');
  rimGrad.addColorStop(0.5, '#FFD700');
  rimGrad.addColorStop(1, '#D49B00');
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 2.6;
  ctx.shadowColor = 'rgba(255, 215, 0, 0.55)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, globeR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 7. Top gold cap / opening ring
  const capW = 34;
  const capH = 10;
  const capGrad = ctx.createLinearGradient(cx - capW / 2, 0, cx + capW / 2, 0);
  capGrad.addColorStop(0, '#9E7004');
  capGrad.addColorStop(0.35, '#FFE875');
  capGrad.addColorStop(0.65, '#FFD700');
  capGrad.addColorStop(1, '#8A6008');
  ctx.fillStyle = capGrad;
  drawRoundedRect(ctx, cx - capW / 2, cy - globeR - 5, capW, capH, 4);
  ctx.fill();

  // 8. Polished gold collar & base below the globe
  const collarY = cy + globeR - 6;
  const collarW = globeR * 0.72;
  const collarH = 14;
  const baseW = globeR * 1.12;
  const baseH = 38;
  const baseY = collarY + collarH - 2;

  const goldGrad = ctx.createLinearGradient(
    cx - baseW / 2,
    0,
    cx + baseW / 2,
    0
  );
  goldGrad.addColorStop(0, '#8A6008');
  goldGrad.addColorStop(0.22, '#FFD700');
  goldGrad.addColorStop(0.48, '#FFF2A6');
  goldGrad.addColorStop(0.75, '#F5B301');
  goldGrad.addColorStop(1, '#785204');

  // Collar
  ctx.fillStyle = goldGrad;
  drawRoundedRect(ctx, cx - collarW / 2, collarY, collarW, collarH, 5);
  ctx.fill();

  // Air nozzle opening at center of collar
  ctx.fillStyle = '#141B3A';
  drawRoundedRect(ctx, cx - 14, collarY + 2, 28, 7, 3);
  ctx.fill();

  // Main pedestal base
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = goldGrad;
  drawRoundedRect(ctx, cx - baseW / 2, baseY, baseW, baseH, 10);
  ctx.fill();
  ctx.restore();

  // Subtle dark trim line on base
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, cx - baseW / 2 + 1, baseY + 1, baseW - 2, baseH - 2, 9);
  ctx.stroke();

  // Small indicator LEDs on base
  ctx.fillStyle = surging ? '#22C55E' : '#FACC15';
  ctx.beginPath();
  ctx.arc(cx - 18, baseY + baseH / 2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FF3D9A';
  ctx.beginPath();
  ctx.arc(cx - 6, baseY + baseH / 2, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // 9. Clean gold chute & small tray built into the right side of the base
  const chuteStartX = cx + collarW * 0.32;
  const chuteStartY = collarY + 10;
  const trayX = cx + baseW * 0.46;
  const trayY = baseY + baseH - 4;

  // Chute tube
  ctx.save();
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(chuteStartX, chuteStartY);
  ctx.quadraticCurveTo(trayX + 4, chuteStartY + 14, trayX, trayY - 6);
  ctx.stroke();

  ctx.strokeStyle = '#1E2752';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(chuteStartX, chuteStartY);
  ctx.quadraticCurveTo(trayX + 4, chuteStartY + 14, trayX, trayY - 6);
  ctx.stroke();
  ctx.restore();

  // Small gold tray
  ctx.fillStyle = goldGrad;
  drawRoundedRect(ctx, trayX - 18, trayY - 6, 36, 10, 4);
  ctx.fill();

  // 10. Drawn ball rolling down the chute into the tray
  if (drawnBallAnim) {
    const elapsed = (nowMs - drawnBallAnim.startTime) / 1000;
    if (elapsed >= 0 && elapsed <= 3.0) {
      let bx = cx;
      let by = cy - globeR;
      if (elapsed < 0.35) {
        // Rise out of top opening
        const t = elapsed / 0.35;
        bx = cx + t * (chuteStartX - cx) * 0.4;
        by = cy - globeR + 8 - Math.sin(t * Math.PI) * 14;
      } else if (elapsed < 0.95) {
        // Roll down the gold chute into tray
        const t = (elapsed - 0.35) / 0.6;
        bx = chuteStartX + (trayX - chuteStartX) * t;
        by = chuteStartY + (trayY - 14 - chuteStartY) * (t * t);
      } else {
        // Rest in tray
        bx = trayX;
        by = trayY - 14;
      }
      drawBall(ctx, bx, by, ballRadius * 0.95, elapsed * 5, drawnBallAnim.meta);
    }
  }
}
