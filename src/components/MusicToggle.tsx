"use client";

import React, { useEffect, useRef, useState } from "react";

// Gentle romantic arpeggio frequencies (Hz) in Fmaj7 -> Dm9 -> Bbmaj7 -> C6
const MELODY_NOTES = [
  349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0,
  293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63,
  233.08, 293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23,
  261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.63,
];

export function MusicToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noteIdxRef = useRef(0);

  const stopScheduler = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const playNote = (ctx: AudioContext, dest: GainNode, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 0.5, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.18, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.14, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

    osc.connect(env);
    subOsc.connect(subGain);
    subGain.connect(env);
    env.connect(dest);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + 1.95);
    subOsc.stop(now + 1.95);
  };

  const toggleMusic = async () => {
    if (!isPlaying) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;

        if (!ctxRef.current) {
          const ctx = new AudioCtx();
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1400, ctx.currentTime);

          const master = ctx.createGain();
          master.gain.setValueAtTime(0.0001, ctx.currentTime);

          filter.connect(master);
          master.connect(ctx.destination);

          ctxRef.current = ctx;
          masterGainRef.current = master;
          // Store filter on master for note routing
          (master as unknown as { _filter: BiquadFilterNode })._filter = filter;
        }

        const ctx = ctxRef.current;
        const master = masterGainRef.current!;
        const filter = (master as unknown as { _filter: BiquadFilterNode })
          ._filter;

        if (ctx.state === "suspended") {
          await ctx.resume();
        }

        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.linearRampToValueAtTime(0.55, now + 1.1);

        // Play first note immediately, then step gently every 680ms
        playNote(ctx, filter as unknown as GainNode, MELODY_NOTES[noteIdxRef.current]);
        noteIdxRef.current = (noteIdxRef.current + 1) % MELODY_NOTES.length;

        stopScheduler();
        timerRef.current = setInterval(() => {
          if (!ctxRef.current || ctxRef.current.state !== "running") return;
          playNote(
            ctxRef.current,
            filter as unknown as GainNode,
            MELODY_NOTES[noteIdxRef.current]
          );
          noteIdxRef.current = (noteIdxRef.current + 1) % MELODY_NOTES.length;
        }, 680);

        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      stopScheduler();
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.7);
      }
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      stopScheduler();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggleMusic}
      aria-label={isPlaying ? "Mute background melody" : "Play soft background melody"}
      aria-pressed={isPlaying}
      className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-rose-200/25 bg-white/5 text-rose-100/85 backdrop-blur-sm transition-all hover:border-rose-200/50 hover:bg-white/10 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
    >
      {isPlaying ? (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 opacity-75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
    </button>
  );
}
