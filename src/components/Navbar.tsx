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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo on dark frosted glass pill with subtle gold & purple glow */}
        <Link
          href="/"
          className="inline-flex items-center rounded-2xl border border-yellow-400/35 bg-[#080D1C]/85 px-3.5 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(255,215,0,0.2)] transition-transform hover:scale-105"
        >
          <img
            src="/slrj-logo.png"
            alt="SLRJ Digital — Official Brand Logo"
            className="h-9 sm:h-10 w-auto object-contain drop-shadow-[0_0_10px_rgba(192,132,252,0.4)]"
          />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/check-coupon"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
              pathname === "/check-coupon"
                ? "bg-yellow-400/15 text-yellow-200 border border-yellow-400/40"
                : "text-[#DCE8FA] hover:text-yellow-200"
            }`}
          >
            <Ticket className="h-3.5 w-3.5 text-yellow-300" />
            <span>My Coupon</span>
          </Link>

          <Link
            href="/results"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
              pathname === "/results"
                ? "bg-yellow-400/15 text-yellow-200 border border-yellow-400/40"
                : "text-[#DCE8FA] hover:text-yellow-200"
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-yellow-300" />
            <span>Results</span>
          </Link>

          <Link
            href="/#register"
            className="btn-gold-shine inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}
