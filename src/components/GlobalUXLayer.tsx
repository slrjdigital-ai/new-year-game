"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";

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

      {children}

      {/* Floating WhatsApp Contact Button */}
      <a
        href="https://wa.me/?text=Hi%20SLRJ%20Digital!%20I%20have%20a%20question%20about%20the%20New%20Year%202027%20Lucky%20Draw."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact SLRJ Digital on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/35 transition-transform hover:scale-110 active:scale-95"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </>
  );
}
