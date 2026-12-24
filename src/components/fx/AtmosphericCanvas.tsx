"use client";

import React, { useEffect, useRef } from "react";
import type { AtmosphereMode } from "@/lib/acts";

export interface AtmosphereState {
  mode: AtmosphereMode;
  intensity: number;
}

interface AtmosphericCanvasProps {
  atmosphereRef: React.MutableRefObject<AtmosphereState>;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  alpha: number;
  phase: number;
  variant: number;
}

const PARTICLE_COUNT = 115;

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

    const createParticle = (w: number, h: number, scatterY = true): Particle => ({
      x: Math.random() * w,
      y: scatterY ? Math.random() * h : Math.random() < 0.5 ? -10 : h + 10,
      size: 0.7 + Math.random() * 2.1,
      speed: 0.35 + Math.random() * 1.15,
      drift: (Math.random() - 0.5) * 0.55,
      alpha: 0.18 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      variant: Math.random(),
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          particles.push(createParticle(width, height, true));
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);

    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const { mode, intensity } = atmosphereRef.current;
      const mult = Math.max(0.25, intensity);

      ctx.clearRect(0, 0, width, height);

      const isRising =
        mode === "embers-gold" ||
        mode === "crimson-ash" ||
        mode === "rage-sparks";
      const isSlowSnow = mode === "snow-dark" || mode === "snow-light";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Determine velocity profile by active atmosphere mode
        let vy = 0;
        let vx = 0;

        if (mode === "embers-gold") {
          vy = -p.speed * 26 * mult;
          vx = Math.sin(elapsed * 0.9 + p.phase) * 14 + p.drift * 8;
        } else if (mode === "snow-dark") {
          vy = p.speed * 34 * mult;
          vx = Math.sin(elapsed * 0.7 + p.phase) * 20 - 12;
        } else if (mode === "crimson-ash") {
          vy = -p.speed * 46 * mult;
          vx = Math.sin(elapsed * 1.4 + p.phase) * 22 + p.drift * 16;
        } else if (mode === "rage-sparks") {
          vy = -p.speed * 88 * mult;
          vx = (p.drift * 48 + Math.sin(elapsed * 2.2 + p.phase) * 24) * mult * 0.65;
        } else if (mode === "snow-light") {
          vy = p.speed * 24 * mult;
          vx = Math.sin(elapsed * 0.6 + p.phase) * 16 - 6;
        } else {
          // moon-dust
          vy = -p.speed * 7 * mult;
          vx = Math.sin(elapsed * 0.35 + p.phase) * 8;
        }

        p.x += vx * dt;
        p.y += vy * dt;

        // Wrap around viewport
        if (isRising && p.y < -18) {
          p.y = height + 12 + Math.random() * 24;
          p.x = Math.random() * width;
        } else if (!isRising && mode !== "moon-dust" && p.y > height + 18) {
          p.y = -12 - Math.random() * 24;
          p.x = Math.random() * width;
        } else if (mode === "moon-dust" && p.y < -18) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }

        if (p.x < -18) p.x = width + 14;
        if (p.x > width + 18) p.x = -14;

        // Determine draw style by atmosphere mode
        if (mode === "embers-gold") {
          const isWarm = p.variant > 0.45;
          const a = p.alpha * (0.45 + 0.35 * Math.sin(elapsed * 2.1 + p.phase));
          ctx.fillStyle = isWarm
            ? `rgba(216, 195, 158, ${a})`
            : `rgba(234, 230, 223, ${a * 0.8})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "snow-dark") {
          const a = p.alpha * 0.72;
          ctx.fillStyle = `rgba(234, 230, 223, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.95, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "crimson-ash") {
          const a = p.alpha * (0.68 + 0.32 * Math.sin(elapsed * 2.6 + p.phase));
          if (p.variant > 0.45) {
            ctx.fillStyle = `rgba(200, 25, 25, ${a})`;
          } else if (p.variant > 0.18) {
            ctx.fillStyle = `rgba(158, 18, 18, ${a * 0.95})`;
          } else {
            ctx.fillStyle = `rgba(110, 12, 12, ${a * 0.85})`;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === "rage-sparks") {
          const a = p.alpha * Math.min(1, 0.72 + mult * 0.16);
          const streak = p.size * (2.6 + mult * 1.4);
          ctx.strokeStyle =
            p.variant > 0.25
              ? `rgba(200, 25, 25, ${a})`
              : `rgba(242, 239, 233, ${a * 0.7})`;
          ctx.lineWidth = Math.max(0.8, p.size * 0.65);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - vx * 0.028, p.y + streak);
          ctx.stroke();
        } else if (isSlowSnow && mode === "snow-light") {
          // Cold charcoal-slate flakes visible against pure #FFFFFF snow backdrop
          const a = p.alpha * 0.48;
          ctx.fillStyle = `rgba(18, 18, 18, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.95, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // moon-dust: sparse silvery motes
          if (i % 2 !== 0) continue;
          const a = p.alpha * 0.36;
          ctx.fillStyle = `rgba(234, 230, 223, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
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
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      aria-hidden="true"
    />
  );
}
