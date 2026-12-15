"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Ticket, Trophy } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  return (
    <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 pt-4 pb-2 sm:px-6 md:flex-row md:justify-between">
      {/* Brand Logo (centered top on mobile, left on desktop) */}
      <Link
        href="/"
        aria-label="SLRJ Digital — Home"
        className="inline-flex items-center justify-center rounded-2xl px-1 py-0.5 transition-transform hover:scale-105 shrink-0"
      >
        <img
          src="/slrj-logo.png"
          alt="SLRJ Digital — Official Brand Logo"
          className="h-14 sm:h-[72px] lg:h-20 w-auto object-contain brightness-95 drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
        />
      </Link>

      {/* Clear Navigation Options (wrapped & centered on mobile so nothing clips off-screen) */}
      <nav
        aria-label="Primary navigation"
        className="flex w-full flex-wrap items-center justify-center gap-2 md:w-auto md:justify-end"
      >
        <Link
          href="/check-coupon"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold transition whitespace-nowrap backdrop-blur-md ${
            pathname === "/check-coupon"
              ? "border border-yellow-400/60 bg-yellow-400/20 text-yellow-200 shadow-[0_0_20px_-6px_rgba(255,215,0,0.5)]"
              : "border border-white/15 bg-[#0d1736]/75 text-slate-100 hover:border-yellow-400/45 hover:text-yellow-200"
          }`}
        >
          <Ticket className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
          <span>Check Coupon</span>
        </Link>

        <Link
          href="/results"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold transition whitespace-nowrap backdrop-blur-md ${
            pathname === "/results"
              ? "border border-yellow-400/60 bg-yellow-400/20 text-yellow-200 shadow-[0_0_20px_-6px_rgba(255,215,0,0.5)]"
              : "border border-white/15 bg-[#0d1736]/75 text-slate-100 hover:border-yellow-400/45 hover:text-yellow-200"
          }`}
        >
          <Trophy className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
          <span>Draw Results</span>
        </Link>

        <Link
          href="/#register"
          className="btn-gold-shine inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>Register · ₹11</span>
        </Link>
      </nav>
    </div>
  );
}
