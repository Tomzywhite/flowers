"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { GIFT_CONFIG } from "@/config";
import { createSeededRng, randomRange } from "@/utils/prng";

export interface TulipProps {
  seed: number;
  x: number;
  y: number;
  baseY?: number;
  scale?: number;
  rotation?: number;
  delay?: number;
  reducedMotion?: boolean;
}

const EASE_ORGANIC = [0.22, 1, 0.36, 1] as const;

export function Tulip({
  seed,
  x,
  y,
  baseY = 430,
  scale = 1,
  rotation = 0,
  delay = 0,
  reducedMotion = false,
}: TulipProps) {
  const geo = useMemo(() => {
    const rng = createSeededRng(seed);
    const curveOffset = randomRange(rng, -20, 20) + x * 0.22;
    const headTilt = rotation + randomRange(rng, -5, 5);
    const headScale = scale * randomRange(rng, 0.93, 1.08);
    const openness = randomRange(rng, 0.92, 1.12);
    return { curveOffset, headTilt, headScale, openness };
  }, [seed, x, scale, rotation]);

  const gradId = `tulip-${seed}`;
  const midX = x * 0.42 + geo.curveOffset;
  const midY = (baseY + y) * 0.5;
  const stemPath = `M 0 ${baseY} Q ${midX} ${midY} ${x} ${y}`;

  const dur = (d: number) => (reducedMotion ? 0.25 : d);
  const del = (d: number) => (reducedMotion ? 0.05 : delay + d);

  // Broad tulip leaf anchoring near base
  const leafDir = x >= 0 ? 1 : -1;

  return (
    <g>
      <defs>
        <linearGradient id={`${gradId}-stem`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#1c3b2b" />
          <stop offset="70%" stopColor={GIFT_CONFIG.colors.stemGreen} />
          <stop offset="100%" stopColor={GIFT_CONFIG.colors.stemHighlight} />
        </linearGradient>

        <linearGradient id={`${gradId}-petal-main`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={GIFT_CONFIG.colors.tulipPale} />
          <stop offset="52%" stopColor="#f578a1" />
          <stop offset="100%" stopColor={GIFT_CONFIG.colors.tulipDeep} />
        </linearGradient>

        <linearGradient id={`${gradId}-petal-side`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffd6e5" />
          <stop offset="58%" stopColor="#eb5d8c" />
          <stop offset="100%" stopColor="#b02253" />
        </linearGradient>

        <radialGradient id={`${gradId}-glow`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="rgba(255, 190, 214, 0.42)" />
          <stop offset="100%" stopColor="rgba(255, 190, 214, 0)" />
        </radialGradient>
      </defs>

      {/* Long Elegant Stem */}
      <motion.path
        d={stemPath}
        fill="none"
        stroke={`url(#${gradId}-stem)`}
        strokeWidth={4.5 * geo.headScale}
        strokeLinecap="round"
        initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 0 : 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: dur(1.15), delay: del(0), ease: EASE_ORGANIC }}
      />

      {/* Broad Sweeping Tulip Leaf */}
      <motion.path
        d={`M ${x * 0.15} ${baseY - 12} C ${x * 0.35 + leafDir * 28} ${baseY - 95}, ${x * 0.72 + leafDir * 44} ${baseY - 150}, ${x * 0.85 + leafDir * 26} ${y + 72} C ${x * 0.55 + leafDir * 14} ${baseY - 115}, ${x * 0.25 + leafDir * 6} ${baseY - 60}, ${x * 0.15} ${baseY - 12} Z`}
        fill={`url(#${gradId}-stem)`}
        opacity="0.92"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: 0.92 }}
        transition={{ duration: dur(0.95), delay: del(0.35), ease: EASE_ORGANIC }}
        style={{ transformOrigin: `${x * 0.15}px ${baseY - 12}px` }}
      />

      {/* Cup-Shaped Tulip Head */}
      <g transform={`translate(${x}, ${y}) rotate(${geo.headTilt}) scale(${geo.headScale})`}>
        <motion.circle
          cx="0"
          cy="-20"
          r="38"
          fill={`url(#${gradId}-glow)`}
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: dur(1.0), delay: del(0.85), ease: EASE_ORGANIC }}
        />

        {/* Back Center Petal */}
        <motion.path
          d="M 0 6 C -16 4, -18 -34, 0 -52 C 18 -34, 16 4, 0 6 Z"
          fill={`url(#${gradId}-petal-main)`}
          stroke="rgba(255, 235, 244, 0.45)"
          strokeWidth="0.7"
          initial={{ scaleY: 0.25, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: dur(1.05), delay: del(0.82), ease: EASE_ORGANIC }}
          style={{ transformOrigin: "0px 4px" }}
        />

        {/* Left Cupped Petal */}
        <motion.path
          d="M 0 8 C -22 6, -30 -20, -14 -44 C -4 -36, 0 -16, 2 6 Z"
          fill={`url(#${gradId}-petal-side)`}
          stroke="rgba(255, 235, 244, 0.45)"
          strokeWidth="0.7"
          initial={{ rotate: 12, scale: 0.3, opacity: 0 }}
          animate={{ rotate: -4 * geo.openness, scale: 1, opacity: 1 }}
          transition={{ duration: dur(1.1), delay: del(0.96), ease: EASE_ORGANIC }}
          style={{ transformOrigin: "0px 6px" }}
        />

        {/* Right Cupped Petal */}
        <motion.path
          d="M 0 8 C 22 6, 30 -20, 14 -44 C 4 -36, 0 -16, -2 6 Z"
          fill={`url(#${gradId}-petal-side)`}
          stroke="rgba(255, 235, 244, 0.45)"
          strokeWidth="0.7"
          initial={{ rotate: -12, scale: 0.3, opacity: 0 }}
          animate={{ rotate: 4 * geo.openness, scale: 1, opacity: 1 }}
          transition={{ duration: dur(1.1), delay: del(1.02), ease: EASE_ORGANIC }}
          style={{ transformOrigin: "0px 6px" }}
        />

        {/* Front Center Overlapping Petal */}
        <motion.path
          d="M 0 8 C -15 7, -17 -22, 0 -42 C 17 -22, 15 7, 0 8 Z"
          fill={`url(#${gradId}-petal-main)`}
          stroke="rgba(255, 242, 248, 0.55)"
          strokeWidth="0.75"
          initial={{ scaleY: 0.2, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 0.96 }}
          transition={{ duration: dur(1.05), delay: del(1.12), ease: EASE_ORGANIC }}
          style={{ transformOrigin: "0px 6px" }}
        />
      </g>
    </g>
  );
}
