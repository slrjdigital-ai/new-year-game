"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function CircularProgress({
  value,
  max = 100,
  size = 184,
  strokeWidth = 10,
  label = "VERIFIED SCORE",
}: {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const [displayNum, setDisplayNum] = useState(0);
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  useEffect(() => {
    let frame = 0;
    const start = displayNum;
    const diff = value - start;
    const duration = 700;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayNum(Math.round(start + diff * eased));
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="silverRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#C4C9D4" />
            <stop offset="100%" stopColor="#8B92A0" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="url(#silverRing)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#8b92a0] uppercase">
          {label}
        </span>
        <div className="mt-0.5 flex items-baseline gap-1">
          <span className="font-[family-name:var(--font-syne)] text-4xl font-extrabold text-metallic">
            {displayNum}
          </span>
          <span className="font-mono text-sm text-[#717885]">/{max}</span>
        </div>
        <span className="mt-1 font-mono text-[11px] text-[#b8bfc9]">{Math.round(pct)}%</span>
      </div>
    </div>
  );
}
