"use client";

import Link from "next/link";

export function SlrjLogo({
  size = "md",
  showTagline = false,
  href = "/",
}: {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  href?: string;
}) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 44 : 34;
  const textClass =
    size === "sm"
      ? "text-sm tracking-[0.22em]"
      : size === "lg"
        ? "text-xl tracking-[0.28em]"
        : "text-base tracking-[0.24em]";

  const content = (
    <div className="inline-flex items-center gap-3 select-none group">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="slrjSilver" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#C4C9D4" />
            <stop offset="100%" stopColor="#7C8391" />
          </linearGradient>
        </defs>
        <polygon
          points="24,3 43,13.5 43,34.5 24,45 5,34.5 5,13.5"
          stroke="url(#slrjSilver)"
          strokeWidth="2"
          fill="rgba(255,255,255,0.03)"
        />
        <path
          d="M16 17L24 12.5L32 17V22L24 26.5L16 22V17Z"
          stroke="url(#slrjSilver)"
          strokeWidth="1.8"
          fill="rgba(255,255,255,0.08)"
        />
        <path
          d="M16 26.5L24 31L32 26.5V31.5L24 36L16 31.5V26.5Z"
          fill="url(#slrjSilver)"
        />
      </svg>
      <div className="flex flex-col">
        <span className={`font-[family-name:var(--font-syne)] font-bold text-metallic ${textClass}`}>
          SLRJ DIGITAL
        </span>
        {showTagline && (
          <span className="text-[10px] font-mono tracking-[0.26em] text-[#8b92a0] uppercase">
            YOUR DIGITAL GROWTH PARTNER
          </span>
        )}
      </div>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
