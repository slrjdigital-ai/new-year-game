"use client";

import { useEffect, useState } from "react";
import { SiteBackground } from "@/components/SiteBackground";

export function GlobalUXLayer({ children }: { children: React.ReactNode }) {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMove = (e: MouseEvent) => {
      if (!mq.matches) setPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <>
      <SiteBackground />

      {/* Custom Animated Cursor Glow (Desktop only) */}
      {!reduced && (
        <div
          className="pointer-events-none fixed z-50 hidden md:block h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 transition-transform duration-75"
          style={{
            left: pos.x,
            top: pos.y,
            background:
              "radial-gradient(circle, rgba(255,215,0,0.22) 0%, rgba(168,85,247,0.12) 45%, transparent 72%)",
          }}
        />
      )}

      <div className="relative z-10">{children}</div>
    </>
  );
}
