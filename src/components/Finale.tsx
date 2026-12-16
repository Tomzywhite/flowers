"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
  isHeart: boolean;
  color: string;
}

const COLORS = ["#ff9ebb", "#ffd1dc", "#f47296", "#ffb3c9", "#ffe5ec"];

export function Finale() {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 640;
    const burstCount = isMobile ? 42 : 75;

    // Initial celebratory burst from center-bottom upward
    const particles: Particle[] = Array.from({ length: burstCount }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
      const speed = 2.6 + Math.random() * 5.2;
      return {
        x: width * 0.5 + (Math.random() - 0.5) * 60,
        y: height * 0.65,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        alpha: 0.95,
        isHeart: i % 2 === 0,
        color: COLORS[i % COLORS.length],
      };
    });

    const drawHeart = (size: number) => {
      const s = size * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.7, 0, s * 1.45);
      ctx.bezierCurveTo(s * 1.1, s * 0.7, s, -s * 0.4, 0, s * 0.4);
      ctx.closePath();
      ctx.fill();
    };

    let rafId = 0;
    let frame = 0;

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + Math.sin(frame * 0.03 + i) * 0.3;
        p.y += p.vy;
        p.vy += 0.032; // gentle gravity
        p.vx *= 0.992;
        p.rot += p.vRot;

        // Fade out softly as they drift down
        if (p.y > height * 0.8) {
          p.alpha -= 0.012;
        }

        if (p.alpha <= 0 || p.y > height + 40) {
          // Recycle a few gentle floating hearts from the bottom
          if (i % 3 === 0 && frame < 500) {
            p.x = Math.random() * width;
            p.y = height + 10;
            p.vx = (Math.random() - 0.5) * 0.8;
            p.vy = -(1.1 + Math.random() * 1.3);
            p.alpha = 0.75;
            p.isHeart = true;
          } else {
            particles.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;

        if (p.isHeart) {
          drawHeart(p.size);
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.85, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
