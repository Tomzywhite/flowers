"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { GIFT_CONFIG } from "@/config";
import { Sky } from "@/components/Sky";
import { Bouquet } from "@/components/Bouquet";
import { Envelope } from "@/components/Envelope";
import { Letter } from "@/components/Letter";
import { Finale } from "@/components/Finale";
import { MusicToggle } from "@/components/MusicToggle";
import { CursorTrail } from "@/components/CursorTrail";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { triggerHaptic } from "@/utils/haptics";

export type ExperienceStage =
  | "intro"
  | "seed"
  | "blooming"
  | "envelope"
  | "letter"
  | "finale";

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  const [sessionKey, setSessionKey] = useState(0);
  const [stage, setStage] = useState<ExperienceStage>("intro");
  const [introText, setIntroText] = useState("");
  const [introDone, setIntroDone] = useState(false);

  // Rose-tap Easter egg state
  const roseTapsRef = useRef(0);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const easterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Type out the short intro line before the glowing seed appears
  useEffect(() => {
    if (stage !== "intro") return;
    const full = GIFT_CONFIG.intro.greeting;

    if (reducedMotion) {
      const t = setTimeout(() => setStage("seed"), 900);
      return () => clearTimeout(t);
    }

    let idx = 0;
    let pauseTimer: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      idx += 1;
      setIntroText(full.slice(0, idx));
      if (idx >= full.length) {
        clearInterval(interval);
        setIntroDone(true);
        pauseTimer = setTimeout(() => {
          setStage("seed");
        }, GIFT_CONFIG.timing.introPauseBeforeSeedMs);
      }
    }, GIFT_CONFIG.timing.introTypeSpeedMs);

    return () => {
      clearInterval(interval);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [stage, reducedMotion, sessionKey]);

  const handleSeedTap = () => {
    if (stage !== "seed") return;
    triggerHaptic([18, 30, 28]);
    setStage("blooming");
  };

  const handleBloomComplete = useCallback(() => {
    setStage((prev) => (prev === "blooming" ? "envelope" : prev));
  }, []);

  const handleEnvelopeOpened = useCallback(() => {
    setStage("letter");
  }, []);

  const handleNoteComplete = useCallback(() => {
    setStage("finale");
  }, []);

  const handleRoseTap = useCallback(() => {
    triggerHaptic(12);
    roseTapsRef.current += 1;
    if (roseTapsRef.current >= GIFT_CONFIG.easterEgg.tapsRequired) {
      roseTapsRef.current = 0;
      setShowEasterEgg(true);
      if (easterTimerRef.current) clearTimeout(easterTimerRef.current);
      easterTimerRef.current = setTimeout(() => {
        setShowEasterEgg(false);
      }, 5500);
    }
  }, []);

  const handleReplay = useCallback(() => {
    triggerHaptic(15);
    setShowEasterEgg(false);
    roseTapsRef.current = 0;
    setIntroText("");
    setIntroDone(false);
    setStage("intro");
    setSessionKey((k) => k + 1);
  }, []);

  useEffect(() => {
    return () => {
      if (easterTimerRef.current) clearTimeout(easterTimerRef.current);
    };
  }, []);

  const showBouquet =
    stage === "blooming" ||
    stage === "envelope" ||
    stage === "letter" ||
    stage === "finale";

  return (
    <MotionConfig reducedMotion="user">
      <main className="safe-area-pad relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden">
        <Sky />
        <CursorTrail />

        {/* Top Header: Route + Music Toggle */}
        <header className="relative z-40 flex w-full max-w-2xl items-center justify-between pt-1">
          <span className="text-xs tracking-[0.2em] text-rose-200/65 uppercase">
            {GIFT_CONFIG.sender.city} &rarr; {GIFT_CONFIG.recipient.city}
          </span>
          <MusicToggle />
        </header>

        {/* Rose-tap Easter Egg Toast */}
        <AnimatePresence>
          {showEasterEgg && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              onClick={() => setShowEasterEgg(false)}
              className="fixed top-16 left-1/2 z-50 w-[90%] max-w-sm -translate-x-1/2 cursor-pointer rounded-full border border-rose-200/40 bg-[#2a1228]/90 px-5 py-3 text-center text-sm tracking-wide text-rose-100 shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-md"
            >
              {GIFT_CONFIG.easterEgg.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Center Stage */}
        <section className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-2 text-center">
          <AnimatePresence mode="wait">
            {(stage === "intro" || stage === "seed") && (
              <motion.div
                key={`intro-${sessionKey}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.7 }}
                className="max-w-md px-4"
              >
                <p className="font-body text-xl leading-relaxed tracking-wide text-rose-100/95 sm:text-2xl">
                  {reducedMotion ? GIFT_CONFIG.intro.greeting : introText}
                  {!introDone && !reducedMotion && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-5 w-[1.5px] translate-y-0.5 animate-pulse bg-rose-300"
                    />
                  )}
                </p>
                {stage === "seed" && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="mt-3 text-sm tracking-widest text-rose-200/60 italic"
                  >
                    {GIFT_CONFIG.intro.subPrompt}
                  </motion.p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bouquet + Envelope/Letter Split Stage (never covers the flower) */}
          {showBouquet && (
            <div
              className={`relative flex w-full max-w-5xl flex-1 items-center justify-center gap-3 md:gap-8 ${
                stage === "blooming"
                  ? "flex-col justify-end pb-2"
                  : "flex-col md:flex-row"
              }`}
            >
              <div
                className={`relative flex w-full items-end justify-center transition-all duration-700 ${
                  stage === "blooming"
                    ? "h-[72dvh] sm:h-[76dvh]"
                    : "h-[36dvh] md:h-[72dvh] md:w-1/2"
                }`}
              >
                <Bouquet
                  key={`bouquet-${sessionKey}`}
                  onBloomComplete={handleBloomComplete}
                  onRoseTap={handleRoseTap}
                  intensifyGlow={stage === "finale"}
                />
              </div>

              {/* Phase 3: Floating Sealed Envelope (beside/below bouquet) */}
              <AnimatePresence>
                {stage === "envelope" && (
                  <div className="relative z-30 flex w-full items-center justify-center py-2 md:w-1/2">
                    <Envelope
                      key={`envelope-${sessionKey}`}
                      onOpened={handleEnvelopeOpened}
                    />
                  </div>
                )}
              </AnimatePresence>

              {/* Phase 4 & 5: Unfolded Love Note + Finale Closing (beside/below bouquet) */}
              <AnimatePresence>
                {(stage === "letter" || stage === "finale") && (
                  <div className="relative z-30 flex w-full items-center justify-center px-1 pb-2 md:w-1/2">
                    <Letter
                      key={`letter-${sessionKey}`}
                      onNoteComplete={handleNoteComplete}
                      isFinale={stage === "finale"}
                      onReplay={handleReplay}
                    />
                  </div>
                )}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Phase 5: Celebratory Floating Hearts & Confetti Petals */}
        {stage === "finale" && <Finale key={`finale-${sessionKey}`} />}

        {/* Phase 1 Bottom Center: Pulsing Glowing Seed */}
        {stage === "seed" || stage === "intro" ? (
          <footer className="relative z-20 flex min-h-[140px] w-full flex-col items-center justify-end pb-4">
            <AnimatePresence>
              {stage === "seed" && (
                <motion.button
                  key="glowing-seed"
                  type="button"
                  onClick={handleSeedTap}
                  aria-label={GIFT_CONFIG.intro.seedPrompt}
                  initial={{ opacity: 0, scale: 0.8, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.35 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="group relative flex min-h-[44px] min-w-[44px] cursor-pointer flex-col items-center gap-3 focus:outline-none"
                >
                  <span className="relative flex h-20 w-20 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="animate-seed-pulse absolute inset-0 rounded-full bg-rose-400/25 blur-xl"
                    />
                    <span
                      aria-hidden="true"
                      className="animate-seed-pulse absolute inset-2 rounded-full border border-rose-300/35 bg-rose-300/10"
                    />
                    <svg
                      viewBox="0 0 64 64"
                      className="relative h-12 w-12 drop-shadow-[0_0_14px_rgba(255,158,187,0.85)] transition-transform duration-300 group-hover:scale-110 group-active:scale-95"
                      aria-hidden="true"
                    >
                      <defs>
                        <radialGradient id="seedCore" cx="45%" cy="35%" r="65%">
                          <stop offset="0%" stopColor="#fff7fa" />
                          <stop offset="45%" stopColor="#ffb3c9" />
                          <stop offset="100%" stopColor="#c93b6b" />
                        </radialGradient>
                      </defs>
                      <path
                        d="M32 10 C42 22, 46 36, 32 52 C18 36, 22 22, 32 10 Z"
                        fill="url(#seedCore)"
                      />
                      <path
                        d="M32 14 C36 24, 36 36, 32 48"
                        stroke="#fff0f5"
                        strokeWidth="1.2"
                        strokeOpacity="0.65"
                        fill="none"
                      />
                    </svg>
                  </span>
                  <span className="text-sm tracking-[0.18em] text-rose-100/90 uppercase">
                    {GIFT_CONFIG.intro.seedPrompt}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </footer>
        ) : null}
      </main>
    </MotionConfig>
  );
}
