"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Ticket, Trophy } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 backdrop-blur-xl ${
        scrolled
          ? "border-b border-yellow-400/30 bg-[#080D1C]/92 shadow-lg shadow-black/50"
          : "border-b border-yellow-400/15 bg-[#080D1C]/72 shadow-md shadow-black/25"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center rounded-xl bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.22)_0%,transparent_74%)] px-2 py-0.5 transition-transform hover:scale-105 shrink-0"
        >
          <img
            src="/slrj-logo.png"
            alt="SLRJ Digital — Official Brand Logo"
            className="h-9 sm:h-14 lg:h-16 w-auto object-contain brightness-125 contrast-110 drop-shadow-[0_0_12px_rgba(255,255,255,0.48)]"
          />
        </Link>

        <nav className="flex items-center gap-1 sm:gap-3 shrink-0">
          <Link
            href="/check-coupon"
            className={`inline-flex items-center gap-1 rounded-xl px-2 py-2 sm:px-3 text-[11px] sm:text-xs font-medium transition whitespace-nowrap ${
              pathname === "/check-coupon"
                ? "bg-yellow-400/15 text-yellow-200 border border-yellow-400/40"
                : "text-[#DCE8FA] hover:text-yellow-200"
            }`}
          >
            <Ticket className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
            <span>My Coupon</span>
          </Link>

          <Link
            href="/results"
            className={`inline-flex items-center gap-1 rounded-xl px-2 py-2 sm:px-3 text-[11px] sm:text-xs font-medium transition whitespace-nowrap ${
              pathname === "/results"
                ? "bg-yellow-400/15 text-yellow-200 border border-yellow-400/40"
                : "text-[#DCE8FA] hover:text-yellow-200"
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
            <span>Results</span>
          </Link>

          <Link
            href="/#register"
            className="btn-gold-shine inline-flex items-center gap-1 rounded-xl px-2.5 py-2 sm:px-4 text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Register</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
