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

const COUNT = 68;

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
          len: 0.7 + Math.random() * 1.35,
          speed: 0.4 + Math.random() * 1.0,
          alpha: 0.12 + Math.random() * 0.28,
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

          ctx.strokeStyle = `rgba(234, 230, 223, ${p.alpha * 0.7})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4 * p.len, p.y + 22 * p.len);
          ctx.stroke();
        } else if (mode === "embers-edges") {
          if (i % 2 !== 0) continue;
          p.y -= p.speed * 54 * dt;
          p.x += Math.sin(elapsed * 1.5 + p.phase) * 12 * dt;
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
          ctx.fillStyle = `rgba(196, 38, 28, ${p.alpha * 1.0})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.0 * p.len, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "snow-fine") {
          p.y += p.speed * 26 * dt;
          p.x += Math.sin(elapsed * 0.65 + p.phase) * 14 * dt - 6 * dt;
          if (p.y > height + 18) {
            p.y = -14;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 14;
          if (p.x > width + 16) p.x = -14;

          ctx.fillStyle = `rgba(234, 230, 223, ${p.alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 0.95 * p.len, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "petals-silver") {
          // Very sparse diagonal silver-gray specks echoing the dawn petals, away from center face
          if (i % 4 !== 0) continue;
          p.y -= p.speed * 15 * dt;
          p.x += (22 + Math.sin(elapsed * 0.6 + p.phase) * 10) * dt;
          if (p.y < -18 || p.x > width + 20) {
            p.y = height * (0.15 + Math.random() * 0.85);
            p.x = -12 + Math.random() * width * 0.35;
          }
          // Skip central face region to keep Guts's profile unobstructed
          if (p.x > width * 0.56 && p.x < width * 0.92 && p.y > height * 0.12 && p.y < height * 0.82) {
            continue;
          }
          ctx.fillStyle = `rgba(210, 214, 220, ${p.alpha * 0.68})`;
          ctx.beginPath();
          ctx.ellipse(
            p.x,
            p.y,
            1.9 * p.len,
            0.85 * p.len,
            Math.sin(elapsed * 0.9 + p.phase) * 0.7 - 0.3,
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
