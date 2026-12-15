"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX, Trophy, ShieldCheck, Lock, BookOpen } from "lucide-react";
import { SlrjLogo } from "./SlrjLogo";
import { useSound } from "./SoundProvider";

export function TopNav({
  playerCode,
  onLogout,
}: {
  playerCode?: string | null;
  onLogout?: () => void;
}) {
  const pathname = usePathname();
  const { muted, toggleMute, playClick } = useSound();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060608]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <SlrjLogo size="sm" />

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/rules"
            onClick={playClick}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium tracking-wider uppercase transition ${
              pathname === "/rules"
                ? "bg-white/10 text-white"
                : "text-[#9ca3af] hover:text-white hover:bg-white/5"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Rules &amp; Rewards
          </Link>

          <Link
            href="/leaderboard"
            onClick={playClick}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium tracking-wider uppercase transition ${
              pathname === "/leaderboard"
                ? "bg-white/10 text-white"
                : "text-[#9ca3af] hover:text-white hover:bg-white/5"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Leaderboard</span>
          </Link>

          <Link
            href="/protocol?mode=PRACTICE"
            onClick={playClick}
            className="btn-silver inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold tracking-wider uppercase"
          >
            <Lock className="h-3.5 w-3.5" />
            Enter PROTOCOL-09
          </Link>

          {playerCode ? (
            <>
              <span className="hidden md:inline-flex items-center rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#d4d8df]">
                {playerCode}
              </span>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onLogout();
                  }}
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#9ca3af] hover:border-white/30 hover:text-white transition"
                >
                  Sign Out
                </button>
              )}
            </>
          ) : (
            <Link
              href="/login"
              onClick={playClick}
              className="rounded-lg px-3 py-1.5 text-xs font-medium tracking-wider uppercase text-[#c8cdd6] hover:text-white transition"
            >
              Login
            </Link>
          )}

          <Link
            href="/admin"
            title="Admin Control Center"
            className="hidden lg:inline-flex items-center justify-center rounded-lg border border-white/10 p-1.5 text-[#717885] hover:border-white/25 hover:text-[#d4d8df] transition"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleMute}
            aria-label="Toggle sound"
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-1.5 text-[#b8bfc9] hover:border-white/30 hover:text-white transition"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
