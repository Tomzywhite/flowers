"use client";

import React, { useEffect, useRef } from "react";
import { GIFT_CONFIG } from "@/config";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface Star {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0.2 (far) to 1.0 (near)
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  tint: string;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  speed: number;
  depth: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

const STAR_TINTS = ["#ffffff", "#fff4e6", "#ffd6e4", "#e0e7ff"];

export function Sky() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const parallaxTarget = useRef({ x: 0, y: 0 });
  const parallaxCurrent = useRef({ x: 0, y: 0 });

  useEffect(() => {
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
    const starCount = reducedMotion ? (isMobile ? 60 : 110) : isMobile ? 90 : 175;
    const fireflyCount = reducedMotion ? 0 : isMobile ? 12 : 22;

    const stars: Star[] = Array.from({ length: starCount }, () => {
      const depth = 0.2 + Math.random() * 0.8;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: (0.45 + Math.random() * 1.45) * (0.6 + depth * 0.5),
        depth,
        baseAlpha: 0.25 + Math.random() * 0.65,
        twinkleSpeed: 0.008 + Math.random() * 0.022,
        twinklePhase: Math.random() * Math.PI * 2,
        tint: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
      };
    });

    const fireflies: Firefly[] = Array.from({ length: fireflyCount }, () => ({
      x: Math.random() * width,
      y: height * (0.25 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.22 - 0.05,
      radius: 1.4 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.03,
      depth: 0.5 + Math.random() * 0.6,
    }));

    const shootingStars: ShootingStar[] = [];
    let nextShootingStarAt = performance.now() + 3500 + Math.random() * 5000;

    // Pointer parallax (desktop & touch drag)
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
      parallaxTarget.current = { x: nx * 18, y: ny * 14 };
    };

    // Phone tilt parallax with permission-safe fallback
    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const clampedGamma = Math.max(-30, Math.min(30, e.gamma));
      const clampedBeta = Math.max(-30, Math.min(30, e.beta - 35));
      parallaxTarget.current = {
        x: (clampedGamma / 30) * 18,
        y: (clampedBeta / 30) * 14,
      };
    };

    let orientationAttached = false;
    const tryAttachOrientation = () => {
      if (orientationAttached || typeof window === "undefined") return;
      if (!("DeviceOrientationEvent" in window)) return;
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      // Only attach automatically if explicit permission API is not required
      if (typeof DOE.requestPermission !== "function") {
        window.addEventListener("deviceorientation", onDeviceOrientation, {
          passive: true,
        });
        orientationAttached = true;
      }
    };

    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      tryAttachOrientation();
    }
    window.addEventListener("resize", resize);

    let rafId = 0;
    let frame = 0;

    const draw = (now: number) => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      // Smoothly ease parallax
      parallaxCurrent.current.x +=
        (parallaxTarget.current.x - parallaxCurrent.current.x) * 0.05;
      parallaxCurrent.current.y +=
        (parallaxTarget.current.y - parallaxCurrent.current.y) * 0.05;

      const px = parallaxCurrent.current.x;
      const py = parallaxCurrent.current.y;

      // 1. Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = (s.x + px * s.depth + width) % width;
        const sy = (s.y + py * s.depth + height) % height;
        const twinkle = reducedMotion
          ? 1
          : 0.55 + 0.45 * Math.sin(frame * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.max(0.08, Math.min(1, s.baseAlpha * twinkle));

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle cross-glint on brighter near stars
        if (s.radius > 1.5 && alpha > 0.7) {
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillRect(sx - s.radius * 2.2, sy - 0.35, s.radius * 4.4, 0.7);
          ctx.fillRect(sx - 0.35, sy - s.radius * 2.2, 0.7, s.radius * 4.4);
        }
      }

      if (!reducedMotion) {
        // 2. Occasional shooting stars
        if (now >= nextShootingStarAt && shootingStars.length < 2) {
          const startX = width * (0.15 + Math.random() * 0.75);
          const startY = height * (0.05 + Math.random() * 0.3);
          const angle = Math.PI * (0.68 + Math.random() * 0.16);
          const speed = 9 + Math.random() * 5;
          shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            length: 70 + Math.random() * 60,
            life: 0,
            maxLife: 36 + Math.random() * 18,
          });
          nextShootingStarAt = now + 4500 + Math.random() * 7500;
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          st.x += st.vx;
          st.y += st.vy;
          st.life += 1;

          const progress = st.life / st.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.9;
          const norm = Math.hypot(st.vx, st.vy) || 1;
          const tailX = st.x - (st.vx / norm) * st.length;
          const tailY = st.y - (st.vy / norm) * st.length;

          const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 240, 245, ${alpha})`);
          grad.addColorStop(0.4, `rgba(255, 182, 208, ${alpha * 0.5})`);
          grad.addColorStop(1, "rgba(255, 182, 208, 0)");

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          if (st.life >= st.maxLife) {
            shootingStars.splice(i, 1);
          }
        }

        // 3. Drifting fireflies
        for (let i = 0; i < fireflies.length; i++) {
          const f = fireflies[i];
          f.x += f.vx + Math.sin(frame * 0.015 + f.phase) * 0.14;
          f.y += f.vy + Math.cos(frame * 0.012 + f.phase) * 0.12;

          if (f.x < -20) f.x = width + 20;
          if (f.x > width + 20) f.x = -20;
          if (f.y < height * 0.15) f.y = height * 0.95;
          if (f.y > height + 20) f.y = height * 0.25;

          const fx = f.x + px * f.depth * 1.1;
          const fy = f.y + py * f.depth * 1.1;
          const glowAlpha = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(frame * f.speed + f.phase));

          const radGrad = ctx.createRadialGradient(
            fx,
            fy,
            0,
            fx,
            fy,
            f.radius * 5
          );
          radGrad.addColorStop(0, `rgba(255, 214, 170, ${glowAlpha})`);
          radGrad.addColorStop(0.4, `rgba(255, 158, 187, ${glowAlpha * 0.45})`);
          radGrad.addColorStop(1, "rgba(255, 158, 187, 0)");

          ctx.globalAlpha = 1;
          ctx.fillStyle = radGrad;
          ctx.beginPath();
          ctx.arc(fx, fy, f.radius * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (reducedMotion) {
      draw(performance.now());
    } else {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (orientationAttached) {
        window.removeEventListener("deviceorientation", onDeviceOrientation);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${GIFT_CONFIG.colors.skyTop} 0%, ${GIFT_CONFIG.colors.skyMid} 62%, ${GIFT_CONFIG.colors.skyBottom} 100%)`,
      }}
    >
      {/* Subtle atmospheric rose-nebula horizon glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[48vh] opacity-45"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 100%, rgba(217, 70, 120, 0.24), rgba(109, 40, 90, 0.1) 55%, transparent 100%)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
