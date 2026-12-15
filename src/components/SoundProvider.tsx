"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

interface SoundContextValue {
  muted: boolean;
  toggleMute: () => void;
  playClick: () => void;
  playHover: () => void;
  playSuccess: () => void;
  playLevelUp: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  muted: false,
  toggleMute: () => {},
  playClick: () => {},
  playHover: () => {},
  playSuccess: () => {},
  playLevelUp: () => {},
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("slrj_sound_muted");
      if (saved === "true") setMuted(true);
    } catch {
      // ignore
    }
  }, []);

  const getAudioCtx = useCallback(() => {
    if (muted || typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current?.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("slrj_sound_muted", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const playTone = useCallback(
    (freq: number, duration: number, type: OscillatorType = "sine", gainVal = 0.04) => {
      const ctx = getAudioCtx();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // ignore audio errors
      }
    },
    [getAudioCtx]
  );

  const playClick = useCallback(() => {
    playTone(540, 0.06, "triangle", 0.035);
  }, [playTone]);

  const playHover = useCallback(() => {
    playTone(760, 0.035, "sine", 0.015);
  }, [playTone]);

  const playSuccess = useCallback(() => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.18, "sine", 0.04), idx * 70);
    });
  }, [getAudioCtx, playTone]);

  const playLevelUp = useCallback(() => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.25, "triangle", 0.045), idx * 90);
    });
  }, [getAudioCtx, playTone]);

  return (
    <SoundContext.Provider value={{ muted, toggleMute, playClick, playHover, playSuccess, playLevelUp }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
