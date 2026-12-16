"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GIFT_CONFIG } from "@/config";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface LetterProps {
  onNoteComplete: () => void;
  isFinale: boolean;
  onReplay: () => void;
}

function getDaysTogether(startDateStr: string): number {
  const start = new Date(`${startDateStr}T00:00:00`);
  if (Number.isNaN(start.getTime())) return 0;
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  return Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function Letter({ onNoteComplete, isFinale, onReplay }: LetterProps) {
  const reducedMotion = useReducedMotion();
  const daysTogether = useMemo(
    () => getDaysTogether(GIFT_CONFIG.relationshipStartDate),
    []
  );

  // Combine salutation + paragraphs into segments for clean typewriter tracking
  const allParagraphs = useMemo(
    () => [GIFT_CONFIG.loveNote.salutation, ...GIFT_CONFIG.loveNote.paragraphs],
    []
  );

  const [paraIndex, setParaIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const completedRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const finishTyping = () => {
    setParaIndex(allParagraphs.length - 1);
    setCharIndex(allParagraphs[allParagraphs.length - 1].length);
    setIsDone(true);
    if (!completedRef.current) {
      completedRef.current = true;
      onNoteComplete();
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(finishTyping, 0);
      return () => clearTimeout(t);
    }
    if (isDone) return;

    const currentPara = allParagraphs[paraIndex];
    if (!currentPara) {
      const t = setTimeout(finishTyping, 0);
      return () => clearTimeout(t);
    }

    if (charIndex >= currentPara.length) {
      // Pause briefly between paragraphs
      const nextTimer = setTimeout(() => {
        if (paraIndex + 1 < allParagraphs.length) {
          setParaIndex((p) => p + 1);
          setCharIndex(0);
        } else {
          finishTyping();
        }
      }, 380);
      return () => clearTimeout(nextTimer);
    }

    const ch = currentPara[charIndex];
    const isPunctuation = [".", ",", "—", "…", "!", "?"].includes(ch);
    const delay = isPunctuation
      ? GIFT_CONFIG.timing.typewriterPunctuationMs
      : GIFT_CONFIG.timing.typewriterBaseMs;

    const timer = setTimeout(() => {
      setCharIndex((c) => c + 1);
    }, delay);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paraIndex, charIndex, isDone, reducedMotion, allParagraphs]);

  // Keep the latest typed line gently scrolled into view on small screens
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || isDone) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [charIndex, paraIndex, isDone]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reducedMotion ? 0.3 : 0.8, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`Love letter to ${GIFT_CONFIG.recipient.petName}`}
      className="relative z-30 mx-auto flex w-full max-w-lg flex-col rounded-2xl border border-rose-200/45 shadow-[0_24px_64px_rgba(0,0,0,0.62)] backdrop-blur-md"
      style={{
        backgroundColor: GIFT_CONFIG.colors.paperBg,
        color: GIFT_CONFIG.colors.paperText,
      }}
    >
      {/* Subtle top metadata bar */}
      <div className="flex items-center justify-between border-b border-rose-900/10 px-5 py-3 text-xs tracking-[0.14em] text-rose-900/70 uppercase sm:px-7">
        <span>
          Together for {daysTogether.toLocaleString()} day
          {daysTogether === 1 ? "" : "s"}
        </span>
        <span>
          {GIFT_CONFIG.sender.city} &rarr; {GIFT_CONFIG.recipient.city}
        </span>
      </div>

      {/* Scrollable letter body */}
      <div
        ref={scrollContainerRef}
        className="max-h-[38dvh] overflow-y-auto px-5 py-4 text-left sm:px-8 sm:py-6 md:max-h-[60dvh]"
      >
        {allParagraphs.map((para, idx) => {
          if (idx > paraIndex) return null;
          const visibleText =
            idx < paraIndex ? para : para.slice(0, charIndex);
          const isCurrent = idx === paraIndex && !isDone;
          const isSalutation = idx === 0;

          return (
            <p
              key={idx}
              className={
                isSalutation
                  ? "mb-4 font-heading text-3xl text-[#8e1d46] sm:text-4xl"
                  : "mb-3.5 font-body text-[17px] leading-relaxed font-medium text-[#2c1622] sm:text-[18.5px]"
              }
            >
              {visibleText}
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-4 w-[1.5px] translate-y-0.5 animate-pulse bg-[#b82954]"
                />
              )}
            </p>
          );
        })}

        {/* Finale closing signature */}
        {isFinale && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.3 : 0.9, delay: 0.25 }}
            className="mt-5 border-t border-rose-900/10 pt-4 text-right"
          >
            <p className="font-heading text-3xl text-[#9b1b49] sm:text-4xl">
              {GIFT_CONFIG.loveNote.closingLine}
            </p>
          </motion.div>
        )}
      </div>

      {/* Footer actions: Skip typing OR Replay */}
      <div className="flex items-center justify-between border-t border-rose-900/10 px-5 py-2.5 sm:px-7">
        {!isDone ? (
          <button
            type="button"
            onClick={finishTyping}
            className="ml-auto min-h-[44px] cursor-pointer px-3 text-xs font-semibold tracking-[0.16em] text-[#8e1d46]/80 uppercase transition-colors hover:text-[#8e1d46] focus:outline-none focus-visible:underline"
          >
            {GIFT_CONFIG.loveNote.skipButtonLabel} &rarr;
          </button>
        ) : (
          <div className="flex w-full items-center justify-between">
            <span className="text-xs tracking-wider text-rose-900/55 italic">
              Tap a rose anytime 🌹
            </span>
            <button
              type="button"
              onClick={onReplay}
              className="min-h-[44px] cursor-pointer rounded-full border border-[#b82954]/30 bg-rose-100/70 px-5 py-2 text-xs font-semibold tracking-[0.16em] text-[#8e1d46] uppercase transition-all hover:bg-rose-200/80 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              {GIFT_CONFIG.finale.replayLabel}
            </button>
          </div>
        )}
      </div>
    </motion.article>
  );
}
