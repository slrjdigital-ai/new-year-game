"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Award, Crown, Medal, Trophy, Volume2, VolumeX } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FireworksCanvas } from "@/components/FireworksCanvas";
import { CountdownTimer } from "@/components/CountdownTimer";

interface WinnerItem {
  rank: number;
  couponNumber: string;
  maskedName: string;
  city: string;
  prizeTitle: string;
}

export default function ResultsPage() {
  const [data, setData] = useState<{
    published: boolean;
    campaignName: string;
    drawDate: string;
    winners: WinnerItem[];
  } | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [spinText, setSpinText] = useState("SLRJ-2027-00000");
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = (freq: number) => {
    if (muted || typeof window === "undefined") return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current && AC) audioCtxRef.current = new AC();
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch("/api/results")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (d.published && d.winners?.length > 0) {
          const spinId = setInterval(() => {
            setSpinText(`SLRJ-2027-${String(Math.floor(Math.random() * 90000) + 10000)}`);
          }, 60);

          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (reduced) {
            clearInterval(spinId);
            setRevealed(3);
            return;
          }

          setTimeout(() => {
            setRevealed(1);
            playChime(523.25);
          }, 900);
          setTimeout(() => {
            setRevealed(2);
            playChime(659.25);
          }, 1900);
          setTimeout(() => {
            clearInterval(spinId);
            setRevealed(3);
            playChime(783.99);
            confetti({
              particleCount: 110,
              spread: 85,
              origin: { y: 0.6 },
              colors: ["#FFD700", "#F5B301", "#FFFFFF", "#C084FC", "#F472B6"],
            });
          }, 2900);
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col">
      <FireworksCanvas />
      <Navbar />

      <main className="relative z-10 flex-1 mx-auto max-w-5xl w-full px-4 py-14 sm:px-6 text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="font-mono text-xs uppercase tracking-widest text-yellow-300">
            OFFICIAL DRAW STAGE
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label="Toggle sound effects"
            className="rounded-lg border border-yellow-400/25 bg-white/5 p-1.5 text-yellow-200 hover:bg-white/10"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-5xl font-extrabold text-gold-shimmer">
          {data?.campaignName || "New Year 2027 Lucky Draw"}
        </h1>

        {!data ? (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : !data.published ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 glass-luxury rounded-3xl p-8 sm:p-12 space-y-6 max-w-2xl mx-auto"
          >
            <Trophy className="mx-auto h-12 w-12 text-yellow-300 animate-bounce" />
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-bold text-white">
              Draw Countdown In Progress
            </h2>
            <p className="text-sm text-slate-300">
              The 3 winning golden tickets will be revealed here on Draw Day.
            </p>
            <CountdownTimer targetDate={data.drawDate} />
            <div>
              <Link
                href="/#register"
                className="btn-gold-shine inline-flex rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-widest"
              >
                Get Your Coupon Before Draw
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="mt-10 space-y-8">
            {/* 3 Slot-Machine Reels */}
            <div className="grid gap-5 md:grid-cols-3 text-left">
              {data.winners.map((w, idx) => {
                const isRevealed = revealed > idx;
                return (
                  <motion.div
                    key={w.couponNumber}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.12 }}
                    className={`glass-luxury rounded-3xl p-6 transition-all ${
                      isRevealed && w.rank === 1
                        ? "border-yellow-400 shadow-[0_0_50px_-10px_rgba(255,215,0,0.6)]"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-yellow-300">
                        {w.rank === 1 ? (
                          <Crown className="h-4 w-4 text-yellow-300" />
                        ) : w.rank === 2 ? (
                          <Medal className="h-4 w-4 text-slate-200" />
                        ) : (
                          <Award className="h-4 w-4 text-amber-400" />
                        )}
                        {w.rank === 1 ? "1ST PLACE" : w.rank === 2 ? "2ND PLACE" : "3RD PLACE"}
                      </span>
                    </div>

                    {/* Slot Reel Display */}
                    <div
                      className={`mt-4 rounded-xl border border-yellow-400/40 bg-black/50 p-4 text-center font-mono text-lg font-extrabold ${
                        isRevealed ? "text-gold-shimmer" : "text-yellow-200/50 animate-pulse"
                      }`}
                    >
                      {isRevealed ? w.couponNumber : spinText}
                    </div>

                    {isRevealed && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="mt-4">
                          <div className="text-base font-bold text-white">{w.maskedName}</div>
                          <div className="text-xs text-slate-400">{w.city}</div>
                        </div>
                        <div className="mt-4 border-t border-yellow-400/20 pt-3 text-xs text-yellow-200 font-semibold">
                          Prize: {w.prizeTitle}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
