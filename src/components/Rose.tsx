"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { GIFT_CONFIG } from "@/config";
import { createSeededRng, randomRange } from "@/utils/prng";

export interface RoseProps {
  seed: number;
  x: number; // Horizontal offset from bouquet center (in SVG viewBox units)
  y: number; // Vertical position of flower head (lower = higher up)
  baseY?: number; // Stem anchor at bottom of bouquet
  scale?: number;
  rotation?: number;
  delay?: number; // Seconds before this rose begins growing
  reducedMotion?: boolean;
  onRoseTap?: () => void;
}

const EASE_ORGANIC = [0.22, 1, 0.36, 1] as const;

export function Rose({
  seed,
  x,
  y,
  baseY = 430,
  scale = 1,
  rotation = 0,
  delay = 0,
  reducedMotion = false,
  onRoseTap,
}: RoseProps) {
  const geo = useMemo(() => {
    const rng = createSeededRng(seed);
    const outerCount = Math.floor(randomRange(rng, 5, 7.99)); // 5-7 outer petals
    const midCount = Math.floor(randomRange(rng, 5, 6.99)); // 5-6 mid petals
    const curveOffset = randomRange(rng, -24, 24) + x * 0.15;
    const headTilt = rotation + randomRange(rng, -6, 6);
    const headScale = scale * randomRange(rng, 0.94, 1.07);
    const leaf1T = randomRange(rng, 0.38, 0.48);
    const leaf2T = randomRange(rng, 0.56, 0.68);
    return {
      outerCount,
      midCount,
      curveOffset,
      headTilt,
      headScale,
      leaf1T,
      leaf2T,
    };
  }, [seed, x, scale, rotation]);

  const gradId = `rose-${seed}`;
  const midX = x * 0.45 + geo.curveOffset;
  const midY = (baseY + y) * 0.52;
  const stemPath = `M 0 ${baseY} Q ${midX} ${midY} ${x} ${y}`;

  // Approximate points along quadratic Bezier for leaves & thorns
  const pointOnStem = (t: number) => {
    const inv = 1 - t;
    return {
      px: 2 * inv * t * midX + t * t * x,
      py: inv * inv * baseY + 2 * inv * t * midY + t * t * y,
    };
  };

  const leaf1 = pointOnStem(geo.leaf1T);
  const leaf2 = pointOnStem(geo.leaf2T);
  const thorn1 = pointOnStem(0.3);
  const thorn2 = pointOnStem(0.75);

  const dur = (d: number) => (reducedMotion ? 0.25 : d);
  const del = (d: number) => (reducedMotion ? 0.05 : delay + d);

  return (
    <g>
      <defs>
        <linearGradient id={`${gradId}-stem`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#1e3d2d" />
          <stop offset="60%" stopColor={GIFT_CONFIG.colors.stemGreen} />
          <stop offset="100%" stopColor={GIFT_CONFIG.colors.stemHighlight} />
        </linearGradient>

        <radialGradient id={`${gradId}-outer`} cx="45%" cy="30%" r="72%">
          <stop offset="0%" stopColor={GIFT_CONFIG.colors.roseBlush} />
          <stop offset="48%" stopColor={GIFT_CONFIG.colors.roseMid} />
          <stop offset="100%" stopColor={GIFT_CONFIG.colors.roseDeep} />
        </radialGradient>

        <radialGradient id={`${gradId}-mid`} cx="50%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#ffe5ec" />
          <stop offset="45%" stopColor="#f883a8" />
          <stop offset="100%" stopColor="#a81f49" />
        </radialGradient>

        <radialGradient id={`${gradId}-inner`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff0f5" />
          <stop offset="40%" stopColor="#ff9ebb" />
          <stop offset="100%" stopColor="#99153e" />
        </radialGradient>

        <radialGradient id={`${gradId}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255, 168, 198, 0.48)" />
          <stop offset="60%" stopColor="rgba(244, 114, 150, 0.16)" />
          <stop offset="100%" stopColor="rgba(244, 114, 150, 0)" />
        </radialGradient>
      </defs>

      {/* Curved Stem */}
      <motion.path
        d={stemPath}
        fill="none"
        stroke={`url(#${gradId}-stem)`}
        strokeWidth={4.2 * geo.headScale}
        strokeLinecap="round"
        initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 0 : 1 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: dur(1.0), delay: del(0), ease: EASE_ORGANIC }}
      />

      {/* Thorns */}
      {[
        { pt: thorn1, dir: 1, d: 0.35 },
        { pt: thorn2, dir: -1, d: 0.65 },
      ].map((th, idx) => (
        <motion.path
          key={idx}
          d={`M ${th.pt.px} ${th.pt.py} L ${th.pt.px + th.dir * 7} ${th.pt.py - 4} L ${th.pt.px + th.dir * 1.5} ${th.pt.py - 7} Z`}
          fill="#2a523c"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.95 }}
          transition={{ duration: dur(0.35), delay: del(th.d), ease: EASE_ORGANIC }}
          style={{ transformOrigin: `${th.pt.px}px ${th.pt.py}px` }}
        />
      ))}

      {/* Unfurling Leaves */}
      <motion.g
        initial={{ scale: 0, opacity: 0, rotate: -25 }}
        animate={{ scale: geo.headScale, opacity: 1, rotate: 0 }}
        transition={{ duration: dur(0.75), delay: del(0.45), ease: EASE_ORGANIC }}
        style={{ transformOrigin: `${leaf1.px}px ${leaf1.py}px` }}
      >
        <path
          d={`M ${leaf1.px} ${leaf1.py} C ${leaf1.px - 18} ${leaf1.py - 22}, ${leaf1.px - 42} ${leaf1.py - 18}, ${leaf1.px - 46} ${leaf1.py - 4} C ${leaf1.px - 34} ${leaf1.py + 8}, ${leaf1.px - 14} ${leaf1.py + 8}, ${leaf1.px} ${leaf1.py} Z`}
          fill={`url(#${gradId}-stem)`}
        />
        <path
          d={`M ${leaf1.px} ${leaf1.py} Q ${leaf1.px - 22} ${leaf1.py - 8} ${leaf1.px - 42} ${leaf1.py - 4}`}
          stroke="#6fb88f"
          strokeWidth="0.9"
          strokeOpacity="0.5"
          fill="none"
        />
      </motion.g>

      <motion.g
        initial={{ scale: 0, opacity: 0, rotate: 25 }}
        animate={{ scale: geo.headScale, opacity: 1, rotate: 0 }}
        transition={{ duration: dur(0.75), delay: del(0.62), ease: EASE_ORGANIC }}
        style={{ transformOrigin: `${leaf2.px}px ${leaf2.py}px` }}
      >
        <path
          d={`M ${leaf2.px} ${leaf2.py} C ${leaf2.px + 18} ${leaf2.py - 24}, ${leaf2.px + 42} ${leaf2.py - 18}, ${leaf2.px + 45} ${leaf2.py - 3} C ${leaf2.px + 33} ${leaf2.py + 9}, ${leaf2.px + 14} ${leaf2.py + 8}, ${leaf2.px} ${leaf2.py} Z`}
          fill={`url(#${gradId}-stem)`}
        />
        <path
          d={`M ${leaf2.px} ${leaf2.py} Q ${leaf2.px + 22} ${leaf2.py - 8} ${leaf2.px + 41} ${leaf2.py - 3}`}
          stroke="#6fb88f"
          strokeWidth="0.9"
          strokeOpacity="0.5"
          fill="none"
        />
      </motion.g>

      {/* Rose Head (Interactive for Easter Egg) */}
      <g
        transform={`translate(${x}, ${y}) rotate(${geo.headTilt}) scale(${geo.headScale})`}
        onClick={onRoseTap}
        style={{ cursor: onRoseTap ? "pointer" : "default" }}
        role={onRoseTap ? "button" : undefined}
        tabIndex={onRoseTap ? 0 : undefined}
        aria-label={onRoseTap ? "Pink rose" : undefined}
        onKeyDown={
          onRoseTap
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onRoseTap();
                }
              }
            : undefined
        }
      >
        {/* Invisible generous touch target (>= 44px) */}
        <circle cx="0" cy="-6" r="38" fill="transparent" />

        {/* Soft floral glow behind bloom */}
        <motion.circle
          cx="0"
          cy="-6"
          r="46"
          fill={`url(#${gradId}-glow)`}
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: dur(1.1), delay: del(0.85), ease: EASE_ORGANIC }}
        />

        {/* Sepals */}
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: dur(0.5), delay: del(0.82), ease: EASE_ORGANIC }}
        >
          <path d="M -8 12 Q -18 20 -24 12 Q -12 8 -4 10 Z" fill="#2d5a43" />
          <path d="M 8 12 Q 18 20 24 12 Q 12 8 4 10 Z" fill="#2d5a43" />
          <path d="M -5 14 Q 0 22 5 14 Z" fill="#3a7255" />
        </motion.g>

        {/* Outer Guard Petals */}
        {Array.from({ length: geo.outerCount }).map((_, i) => {
          const angle = (i / geo.outerCount) * 360 + (i % 2 === 0 ? 12 : -8);
          return (
            <motion.g
              key={`outer-${i}`}
              transform={`rotate(${angle})`}
              initial={{ scale: 0.15, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: dur(0.9),
                delay: del(0.9 + i * 0.08),
                ease: EASE_ORGANIC,
              }}
            >
              <path
                d="M 0 6 C -22 2, -30 -24, -12 -34 C -4 -38, 4 -38, 12 -34 C 30 -24, 22 2, 0 6 Z"
                fill={`url(#${gradId}-outer)`}
                stroke="rgba(255, 225, 235, 0.45)"
                strokeWidth="0.7"
              />
              {/* Inner petal shadow */}
              <path
                d="M 0 5 C -14 0, -18 -14, -8 -22 C 0 -16, 8 -22, 8 -22 C 18 -14, 14 0, 0 5 Z"
                fill="rgba(120, 14, 52, 0.22)"
              />
            </motion.g>
          );
        })}

        {/* Mid-layer Cupped Petals */}
        {Array.from({ length: geo.midCount }).map((_, i) => {
          const angle = (i / geo.midCount) * 360 + 28;
          return (
            <motion.g
              key={`mid-${i}`}
              transform={`rotate(${angle})`}
              initial={{ scale: 0.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: dur(0.85),
                delay: del(1.25 + i * 0.07),
                ease: EASE_ORGANIC,
              }}
            >
              <path
                d="M 0 4 C -16 1, -21 -17, -8 -25 C -2 -28, 2 -28, 8 -25 C 21 -17, 16 1, 0 4 Z"
                fill={`url(#${gradId}-mid)`}
                stroke="rgba(255, 235, 242, 0.5)"
                strokeWidth="0.65"
              />
            </motion.g>
          );
        })}

        {/* Inner Spiral Heart */}
        <motion.g
          initial={{ scale: 0, opacity: 0, rotate: -35 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: dur(0.95), delay: del(1.55), ease: EASE_ORGANIC }}
        >
          <path
            d="M 0 2 C -11 0, -14 -12, -5 -17 C 2 -20, 12 -14, 10 -4 C 8 2, 2 3, 0 2 Z"
            fill={`url(#${gradId}-inner)`}
            stroke="rgba(255, 240, 246, 0.55)"
            strokeWidth="0.6"
          />
          <path
            d="M -2 -1 C -7 -3, -7 -10, -1 -12 C 5 -13, 8 -6, 3 -2 C 0 0, -2 -1, -2 -1 Z"
            fill="#9b1540"
          />
          <path
            d="M -1 -4 C -4 -5, -3 -9, 1 -9 C 4 -9, 4 -4, 0 -3 Z"
            fill="#ffbfd4"
            opacity="0.85"
          />
        </motion.g>
      </g>
    </g>
  );
}
