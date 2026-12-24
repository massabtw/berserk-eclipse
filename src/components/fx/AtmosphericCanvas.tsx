"use client";

import React, { useEffect, useRef } from "react";
import type { AtmosphereMode } from "@/lib/acts";

export interface AtmosphereState {
  mode: AtmosphereMode;
}

interface AtmosphericCanvasProps {
  atmosphereRef: React.MutableRefObject<AtmosphereState>;
}

interface Particle {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  phase: number;
  side: "left" | "right";
}

const COUNT = 72;

export function AtmosphericCanvas({ atmosphereRef }: AtmosphericCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastTime = performance.now();

    const particles: Particle[] = [];

    const seed = (w: number, h: number) => {
      particles.length = 0;
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 0.7 + Math.random() * 1.4,
          speed: 0.4 + Math.random() * 1.0,
          alpha: 0.1 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          side: i % 2 === 0 ? "left" : "right",
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) seed(width, height);
    };

    resize();
    window.addEventListener("resize", resize);

    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const { mode } = atmosphereRef.current;
      ctx.clearRect(0, 0, width, height);

      if (mode === "none") {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mode === "rain-fine") {
          p.y += p.speed * 420 * dt;
          p.x -= p.speed * 68 * dt;
          if (p.y > height + 30) {
            p.y = -24;
            p.x = Math.random() * (width + 120);
          }
          if (p.x < -30) p.x = width + 20;

          ctx.strokeStyle = `rgba(234, 230, 223, ${p.alpha * 0.72})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4 * p.len, p.y + 22 * p.len);
          ctx.stroke();
        } else if (mode === "feathers-soft") {
          if (i % 3 !== 0) continue;
          p.y += p.speed * 22 * dt;
          p.x += Math.sin(elapsed * 0.8 + p.phase) * 18 * dt;
          if (p.y > height + 20) {
            p.y = -18;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = `rgba(245, 242, 236, ${p.alpha * 0.9})`;
          ctx.beginPath();
          ctx.ellipse(
            p.x,
            p.y,
            2.2 * p.len,
            0.9 * p.len,
            Math.sin(elapsed + p.phase) * 0.8,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else if (mode === "ash-edges") {
          // Strictly outer 18% left/right edges so faces stay 100% untouched
          if (i % 2 !== 0) continue;
          p.y -= p.speed * 28 * dt;
          if (p.y < -16) {
            p.y = height + 16;
            p.x =
              p.side === "left"
                ? Math.random() * width * 0.18
                : width * (0.82 + Math.random() * 0.18);
          }
          if (p.x > width * 0.18 && p.x < width * 0.82) {
            p.x =
              p.side === "left"
                ? Math.random() * width * 0.18
                : width * (0.82 + Math.random() * 0.18);
          }
          ctx.fillStyle = `rgba(184, 24, 24, ${p.alpha * 0.95})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.1 * p.len, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "embers-edges") {
          // Subtle embers confined to outer 20% flanks
          if (i % 2 !== 0) continue;
          p.y -= p.speed * 58 * dt;
          p.x += Math.sin(elapsed * 1.6 + p.phase) * 14 * dt;
          if (p.y < -16) {
            p.y = height + 16;
            p.x =
              p.side === "left"
                ? Math.random() * width * 0.2
                : width * (0.8 + Math.random() * 0.2);
          }
          if (p.x > width * 0.2 && p.x < width * 0.8) {
            p.x =
              p.side === "left"
                ? Math.random() * width * 0.2
                : width * (0.8 + Math.random() * 0.2);
          }
          ctx.fillStyle = `rgba(196, 38, 28, ${p.alpha * 1.1})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.0 * p.len, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "petals-subtle") {
          // Almost imperceptible drifting specks accompanying the flower epilogue
          if (i % 4 !== 0) continue;
          p.y -= p.speed * 18 * dt;
          p.x += (10 + Math.sin(elapsed * 0.7 + p.phase) * 14) * dt;
          if (p.y < -18 || p.x > width + 20) {
            p.y = height + 14;
            p.x = Math.random() * width * 0.85;
          }
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.78})`;
          ctx.beginPath();
          ctx.ellipse(
            p.x,
            p.y,
            1.7 * p.len,
            0.85 * p.len,
            Math.sin(elapsed + p.phase) * 0.9,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [atmosphereRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
