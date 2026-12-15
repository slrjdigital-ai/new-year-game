"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Award, Crown, Medal, RefreshCw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";
import { CountdownTimer } from "@/components/CountdownTimer";

interface WinnerItem {
  rank: number;
  couponNumber: string;
  maskedName: string;
  city: string;
  prizeTitle: string;
}

export function WinnersRevealStage({ forcePreviewDraw = false }: { forcePreviewDraw?: boolean }) {
  const [data, setData] = useState<{
    published: boolean;
    drawCompleted: boolean;
    campaignName: string;
    drawDate: string;
    winners: WinnerItem[];
  } | null>(null);
  const [revealedRanks, setRevealedRanks] = useState<number[]>([]);
  const [spinText, setSpinText] = useState("SLRJ-2027-00000");
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = useCallback(
    (freq: number, dur = 0.4) => {
      if (muted || typeof window === "undefined") return;
      try {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current && AC) audioCtxRef.current = new AC();
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch {
        // ignore
      }
    },
    [muted]
  );

  const fetchResults = useCallback(() => {
    const isPreviewDraw =
      forcePreviewDraw ||
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("preview") === "draw");

    const handleData = (d: {
      published: boolean;
      drawCompleted: boolean;
      campaignName: string;
      drawDate: string;
      winners: WinnerItem[];
    }) => {
      setData(d);
      if (d.published && d.winners?.length > 0) {
        setRevealedRanks([]);
        const spinId = setInterval(() => {
          setSpinText(`SLRJ-2027-${String(Math.floor(Math.random() * 90000) + 10000)}`);
        }, 55);

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
          clearInterval(spinId);
          setRevealedRanks([1, 2, 3]);
          return;
        }

        setTimeout(() => {
          setRevealedRanks([3]);
          playChime(523.25);
          confetti({ particleCount: 35, spread: 55, origin: { x: 0.78, y: 0.6 }, colors: ["#F59E0B", "#FFFFFF"] });
        }, 1300);

        setTimeout(() => {
          setRevealedRanks([3, 2]);
          playChime(659.25);
          confetti({ particleCount: 45, spread: 60, origin: { x: 0.5, y: 0.6 }, colors: ["#E2E8F0", "#FFD700"] });
        }, 2600);

        setTimeout(() => {
          clearInterval(spinId);
          setRevealedRanks([3, 2, 1]);
          playChime(880, 0.65);
          confetti({
            particleCount: 130,
            spread: 95,
            origin: { y: 0.55 },
            colors: ["#FFD700", "#F5B301", "#FFFFFF", "#C084FC", "#F472B6"],
          });
        }, 3900);
      }
    };

    if (isPreviewDraw) {
      handleData({
        published: true,
        drawCompleted: true,
        campaignName: "SLRJ Digital New Year 2027 Lucky Draw",
        drawDate: new Date().toISOString(),
        winners: [
          { rank: 1, couponNumber: "SLRJ-2027-00007", maskedName: "Ra*** K.", city: "Hyderabad", prizeTitle: "75% Discount on Website Development" },
          { rank: 2, couponNumber: "SLRJ-2027-00019", maskedName: "Pr*** N.", city: "Mumbai", prizeTitle: "50% Discount on Website Development" },
          { rank: 3, couponNumber: "SLRJ-2027-00042", maskedName: "Am*** S.", city: "Bengaluru", prizeTitle: "25% Discount on Website Development" },
        ],
      });
      return;
    }

    fetch("/api/results")
      .then((r) => r.json())
      .then(handleData);
  }, [playChime, forcePreviewDraw]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const timeExpired = data?.drawDate ? Date.now() >= new Date(data.drawDate).getTime() : false;

  return (
    <div className="mx-auto max-w-5xl w-full px-4 py-10 sm:px-6 text-center">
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
        {data?.campaignName || "SLRJ Digital New Year 2027 Lucky Draw"}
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
            {timeExpired
              ? data.drawCompleted
                ? "Winners Drawn — Publishing Shortly"
                : "Draw Time Reached — Admin Selecting Winners"
              : "Draw Countdown In Progress"}
          </h2>
          <p className="text-sm text-slate-300">
            {timeExpired
              ? "The admin is selecting the 3 winning coupon numbers. Refresh in a moment to watch the live winners reveal!"
              : "The 3 winning golden tickets will be revealed here once the countdown finishes and the admin publishes the draw."}
          </p>
          {!timeExpired && <CountdownTimer targetDate={data.drawDate} />}
          <div className="flex flex-wrap justify-center gap-3">
            {timeExpired ? (
              <button
                type="button"
                onClick={fetchResults}
                className="btn-gold-shine inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-widest"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Results
              </button>
            ) : (
              <Link
                href="/#register"
                className="btn-gold-shine inline-flex rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-widest"
              >
                Get Your Coupon Before Draw
              </Link>
            )}
          </div>
        </motion.div>
      ) : (
        <div className="mt-8 space-y-8">
          {revealedRanks.length < 3 && (
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="inline-flex items-center gap-2 rounded-full border border-yellow-400/45 bg-yellow-400/15 px-5 py-2 font-mono text-xs font-bold tracking-widest text-yellow-200"
            >
              <Sparkles className="h-4 w-4" />
              REVEALING TOP 3 WINNERS...
            </motion.div>
          )}

          <div className="grid gap-5 md:grid-cols-3 text-left">
            {data.winners.map((w, idx) => {
              const isRevealed = revealedRanks.includes(w.rank);
              return (
                <motion.div
                  key={w.couponNumber}
                  initial={{ opacity: 0, scale: 0.9, rotateY: 45 }}
                  animate={
                    isRevealed
                      ? { opacity: 1, scale: w.rank === 1 ? 1.03 : 1, rotateY: 0 }
                      : { opacity: 0.85, scale: 0.96, rotateY: 0 }
                  }
                  transition={{ duration: 0.55, type: "spring" }}
                  className={`glass-luxury rounded-3xl p-6 transition-all ${
                    isRevealed && w.rank === 1
                      ? "border-yellow-400 shadow-[0_0_55px_-8px_rgba(255,215,0,0.7)]"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-yellow-300">
                      {w.rank === 1 ? (
                        <Crown className="h-5 w-5 text-yellow-300" />
                      ) : w.rank === 2 ? (
                        <Medal className="h-5 w-5 text-slate-200" />
                      ) : (
                        <Award className="h-5 w-5 text-amber-400" />
                      )}
                      {w.rank === 1 ? "1ST PLACE — CHAMPION" : w.rank === 2 ? "2ND PLACE" : "3RD PLACE"}
                    </span>
                  </div>

                  <div
                    className={`mt-4 rounded-xl border border-yellow-400/45 bg-black/55 p-4 text-center font-mono text-lg sm:text-xl font-extrabold ${
                      isRevealed ? "text-gold-shimmer" : "text-yellow-200/60 animate-pulse"
                    }`}
                  >
                    {isRevealed ? w.couponNumber : spinText}
                  </div>

                  {isRevealed ? (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <div className="mt-4">
                        <div className="text-lg font-bold text-white">{w.maskedName}</div>
                        <div className="text-xs text-slate-400">{w.city}</div>
                      </div>
                      <div className="mt-4 border-t border-yellow-400/20 pt-3 text-xs text-yellow-200 font-semibold">
                        Prize: {w.prizeTitle}
                      </div>
                    </motion.div>
                  ) : (
                    <div className="mt-5 text-center font-mono text-[11px] text-slate-400">
                      SPINNING REEL #{idx + 1}...
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
