"use client";

import { useEffect, useRef } from "react";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Drifter {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  color: string;
}

export function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const isMobile = w < 768;

    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const colors = ["#ffd700", "#f5b301", "#fef08a", "#c084fc", "#f472b6", "#ffffff"];
    const sparks: Spark[] = [];

    const drifters: Drifter[] = Array.from({ length: isMobile ? 22 : 46 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: Math.random() * 0.45 + 0.2,
      vx: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 2.2 + 0.8,
      alpha: Math.random() * 0.65 + 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const spawnBurst = () => {
      const cx = Math.random() * w * 0.8 + w * 0.1;
      const cy = Math.random() * h * 0.45 + h * 0.08;
      const count = isMobile ? 16 : 28;
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
        const speed = Math.random() * 2.4 + 0.9;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 52 + Math.random() * 35,
          color,
          size: Math.random() * 2.2 + 1,
        });
      }
    };

    spawnBurst();
    let frame = 0;
    let animId = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, w, h);

      if (frame % (isMobile ? 120 : 85) === 0) spawnBurst();

      // Floating golden confetti & stars
      for (const d of drifters) {
        d.y += d.vy;
        d.x += d.vx;
        if (d.y > h + 10) {
          d.y = -10;
          d.x = Math.random() * w;
        }
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.022;
        s.life++;
        ctx.globalAlpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        if (s.life >= s.maxLife) sparks.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-75" />;
}
