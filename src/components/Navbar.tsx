"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, HelpCircle, Gift, Trophy } from "lucide-react";
import { OFFER_CONFIG } from "@/lib/offerConfig";

export function Navbar() {
  const [registrationClosed, setRegistrationClosed] = useState(false);

  useEffect(() => {
    const check = () =>
      setRegistrationClosed(Date.now() >= new Date(OFFER_CONFIG.registrationEndIso).getTime());
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 pt-4 pb-2 sm:px-6 md:flex-row md:justify-between">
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

      <nav
        aria-label="Primary navigation"
        className="flex w-full flex-wrap items-center justify-center gap-2 md:w-auto md:justify-end"
      >
        <Link
          href="/#what-you-get"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0d1736]/75 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-100 transition whitespace-nowrap backdrop-blur-md hover:border-yellow-400/45 hover:text-yellow-200"
        >
          <Gift className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
          <span>Offer Details</span>
        </Link>

        <Link
          href="/#faq"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0d1736]/75 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-100 transition whitespace-nowrap backdrop-blur-md hover:border-yellow-400/45 hover:text-yellow-200"
        >
          <HelpCircle className="h-3.5 w-3.5 text-yellow-300 shrink-0" />
          <span>FAQ</span>
        </Link>

        {registrationClosed ? (
          <Link
            href="/results"
            className="btn-gold-shine inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap"
          >
            <Trophy className="h-3.5 w-3.5 shrink-0" />
            <span>Draw Results</span>
          </Link>
        ) : (
          <Link
            href="/#claim-ticket"
            className="btn-gold-shine inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Claim your golden ticket</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
