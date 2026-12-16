"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GIFT_CONFIG } from "@/config";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { triggerHaptic } from "@/utils/haptics";

interface EnvelopeProps {
  onOpened: () => void;
}

export function Envelope({ onOpened }: EnvelopeProps) {
  const reducedMotion = useReducedMotion();
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    triggerHaptic([16, 28, 22]);

    const delayMs = reducedMotion ? 350 : 1250;
    setTimeout(() => {
      onOpened();
    }, delayMs);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -24, scale: 0.96 }}
      transition={{ duration: reducedMotion ? 0.35 : 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-30 flex flex-col items-center justify-center px-4"
    >
      {/* Gentle floating motion */}
      <motion.div
        animate={
          reducedMotion || isOpening
            ? undefined
            : { y: [0, -8, 0] }
        }
        transition={
          reducedMotion || isOpening
            ? undefined
            : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative"
      >
        {/* Rose-gold ambient aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-3xl opacity-75 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(244, 162, 184, 0.38) 0%, rgba(212, 155, 126, 0.18) 55%, transparent 75%)",
          }}
        />

        <button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          aria-label={`Open letter for ${GIFT_CONFIG.recipient.petName}`}
          className="group relative block min-h-[44px] min-w-[44px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091a]"
          style={{ perspective: "1000px" }}
        >
          {/* Envelope Container */}
          <div className="relative h-[190px] w-[290px] rounded-xl shadow-[0_22px_50px_rgba(0,0,0,0.55)] sm:h-[210px] sm:w-[330px]">
            {/* Back / Inner Envelope Pocket */}
            <div
              className="absolute inset-0 rounded-xl border border-rose-200/40"
              style={{
                background:
                  "linear-gradient(160deg, #fff5f7 0%, #f7dce4 55%, #ecc4d0 100%)",
              }}
            />

            {/* Sliding Letter Card inside envelope */}
            <motion.div
              initial={{ y: 14, opacity: 0.9 }}
              animate={
                isOpening
                  ? { y: reducedMotion ? -18 : -96, opacity: 1 }
                  : { y: 14, opacity: 0.9 }
              }
              transition={{
                duration: reducedMotion ? 0.25 : 0.75,
                delay: reducedMotion ? 0.05 : 0.48,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-x-4 top-3 bottom-3 z-10 flex flex-col items-center justify-start rounded-lg border border-rose-200/70 bg-[#fff9fb] p-4 shadow-md"
            >
              <div className="h-1.5 w-16 rounded-full bg-rose-200/70" />
              <p className="mt-3 font-heading text-2xl text-rose-800/85">
                {GIFT_CONFIG.loveNote.salutation}
              </p>
              <div className="mt-2 h-1 w-3/4 rounded-full bg-rose-200/50" />
              <div className="mt-1.5 h-1 w-2/3 rounded-full bg-rose-200/40" />
            </motion.div>

            {/* Front Envelope Lower V-Pocket (covers bottom of sliding letter) */}
            <svg
              viewBox="0 0 330 210"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-xl"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="envLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fcebf0" />
                  <stop offset="100%" stopColor="#ecc2cf" />
                </linearGradient>
                <linearGradient id="envBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#fff4f7" />
                  <stop offset="100%" stopColor="#e8b8c7" />
                </linearGradient>
              </defs>
              {/* Left & Right diagonal folds */}
              <path d="M 0 0 L 165 112 L 0 210 Z" fill="url(#envLeft)" />
              <path d="M 330 0 L 165 112 L 330 210 Z" fill="url(#envLeft)" opacity="0.92" />
              {/* Bottom fold */}
              <path
                d="M 0 210 L 165 98 L 330 210 Z"
                fill="url(#envBottom)"
                stroke="rgba(212, 155, 126, 0.35)"
                strokeWidth="1"
              />
            </svg>

            {/* 3D Top Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={isOpening ? { rotateX: -172 } : { rotateX: 0 }}
              transition={{
                duration: reducedMotion ? 0.25 : 0.72,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: "top center",
                transformStyle: "preserve-3d",
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[120px]"
            >
              <svg
                viewBox="0 0 330 120"
                className="h-full w-full drop-shadow-[0_6px_10px_rgba(80,20,40,0.18)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="envFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#fff6f8" />
                    <stop offset="100%" stopColor="#f2cad6" />
                  </linearGradient>
                </defs>
                <path
                  d="M 2 2 L 328 2 L 165 114 Z"
                  fill="url(#envFlap)"
                  stroke="rgba(212, 155, 126, 0.45)"
                  strokeWidth="1"
                />
              </svg>
            </motion.div>

            {/* Rose-Gold Wax Seal */}
            <motion.div
              initial={{ scale: 1, opacity: 1 }}
              animate={
                isOpening
                  ? { scale: 1.25, opacity: 0, rotate: 12 }
                  : { scale: 1, opacity: 1 }
              }
              transition={{ duration: reducedMotion ? 0.2 : 0.4 }}
              className="pointer-events-none absolute top-[94px] left-1/2 z-40 -translate-x-1/2 -translate-y-1/2 sm:top-[104px]"
            >
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full shadow-[0_6px_16px_rgba(70,18,35,0.45)] transition-transform duration-300 group-hover:scale-105"
                style={{
                  background: `radial-gradient(circle at 35% 30%, ${GIFT_CONFIG.colors.waxSealHighlight}, ${GIFT_CONFIG.colors.waxSealGold} 58%, #9e6249 100%)`,
                  border: "2px solid rgba(255, 232, 220, 0.55)",
                }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#fff2ea]/40">
                  <span className="font-heading text-2xl text-[#4a1c28] select-none">
                    {GIFT_CONFIG.recipient.waxSealInitial}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpening ? 0 : 0.9 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mt-6 text-sm tracking-[0.2em] text-rose-100/90 uppercase"
      >
        Tap to open your letter
      </motion.p>
    </motion.div>
  );
}
