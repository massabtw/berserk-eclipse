"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { audioEngine } from "@/lib/audioEngine";

interface PreloaderProps {
  onEnter: () => void;
  onDismissComplete: () => void;
}

export function Preloader({ onEnter, onDismissComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ashCanvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isTrackReady, setIsTrackReady] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Strict scroll reset on Preloader mount
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    // Immediately kick off Track 1 preloading (NEVER blocked by Tracks 2-4)
    audioEngine.preloadInitialTrack();
    const unsub = audioEngine.subscribe((snap) => {
      setIsTrackReady(snap.isTrack1Ready);
    });

    return () => {
      unsub();
    };
  }, []);

  // Subtle floating ash particles behind the Brand of Sacrifice
  useEffect(() => {
    const canvas = ashCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    interface AshMote {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      alpha: number;
      crimson: boolean;
      phase: number;
    }

    let motes: AshMote[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = Array.from({ length: 48 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.6,
        vy: -(0.18 + Math.random() * 0.42),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: 0.12 + Math.random() * 0.38,
        crimson: Math.random() > 0.72,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    let time = 0;
    const tick = () => {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(time + m.phase) * 0.18;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        ctx.fillStyle = m.crimson
          ? `rgba(158, 18, 18, ${m.alpha})`
          : `rgba(234, 230, 223, ${m.alpha * 0.75})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleEnter = () => {
    if (isLeaving) return;
    setIsLeaving(true);

    // Synchronously trigger AudioContext resume + Track 0 start in gesture handler
    onEnter();

    const tl = gsap.timeline({
      onComplete: onDismissComplete,
    });

    if (contentRef.current) {
      tl.to(
        contentRef.current,
        {
          opacity: 0,
          scale: 0.96,
          duration: 0.65,
          ease: "power3.inOut",
        },
        0
      );
    }

    if (containerRef.current) {
      tl.to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.85,
          ease: "power2.inOut",
        },
        0.22
      );
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] select-none overflow-hidden"
      role="dialog"
      aria-label="Abertura — Berserk: A Espiral do Eclipse"
    >
      <canvas
        ref={ashCanvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Subtle radial abyssal depth */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(158, 18, 18, 0.08) 0%, rgba(5, 5, 5, 0) 48%, rgba(0, 0, 0, 0.82) 100%)",
        }}
      />

      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
      >
        {/* Minimalist Brand of Sacrifice SVG */}
        <div className="mb-10 flex items-center justify-center brand-glow">
          <svg
            viewBox="0 0 120 200"
            className="h-36 w-auto md:h-44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Marca do Sacrifício"
          >
            {/* Central spear spine */}
            <path
              d="M60 12 L60 188"
              stroke="#9E1212"
              strokeWidth="2.4"
              strokeLinecap="square"
              className="brand-stroke"
              style={{ ["--path-len" as string]: 200 }}
            />
            {/* Upper diamond & forked crown horns */}
            <path
              d="M60 22 L38 46 L60 72 L82 46 Z"
              stroke="#9E1212"
              strokeWidth="2.4"
              strokeLinejoin="miter"
              className="brand-stroke brand-stroke-delay-1"
              style={{ ["--path-len" as string]: 220 }}
            />
            <path
              d="M38 46 L26 22 M82 46 L94 22"
              stroke="#9E1212"
              strokeWidth="2.2"
              strokeLinecap="square"
              className="brand-stroke brand-stroke-delay-2"
              style={{ ["--path-len" as string]: 120 }}
            />
            {/* Lower crossed diamond */}
            <path
              d="M60 72 L24 114 L60 166 L96 114 Z"
              stroke="#9E1212"
              strokeWidth="2.4"
              strokeLinejoin="miter"
              className="brand-stroke brand-stroke-delay-2"
              style={{ ["--path-len" as string]: 280 }}
            />
            {/* Outer barbed hooks */}
            <path
              d="M24 114 L42 96 M96 114 L78 96 M24 114 L38 144 M96 114 L82 144"
              stroke="#9E1212"
              strokeWidth="2.1"
              strokeLinecap="square"
              className="brand-stroke brand-stroke-delay-3"
              style={{ ["--path-len" as string]: 220 }}
            />
          </svg>
        </div>

        {/* Monumental Title */}
        <h1 className="font-display text-4xl font-normal tracking-[0.44em] text-[#EAE6DF] pl-[0.44em] md:text-6xl">
          BERSERK
        </h1>

        <p className="mt-4 font-mono text-[10px] tracking-[0.38em] text-[#7A7670] uppercase pl-[0.38em] md:text-[11px]">
          CRÔNICA DA CAUSALIDADE
        </p>

        {/* Brutalist editorial entry button */}
        <button
          type="button"
          onClick={handleEnter}
          disabled={isLeaving}
          className="group relative mt-12 cursor-pointer border border-[#EAE6DF]/25 bg-transparent px-9 py-3.5 font-mono text-[11px] tracking-[0.3em] text-[#EAE6DF] uppercase transition-all duration-500 hover:border-[#9E1212] hover:bg-[#9E1212]/10 focus:outline-none focus-visible:border-[#9E1212]"
        >
          <span className="relative z-10">ENTRAR NO ECLIPSE</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#9E1212] transition-transform duration-500 group-hover:scale-x-100"
          />
        </button>

        {/* Audio readiness indicator */}
        <div className="mt-6 flex items-center gap-2.5 font-mono text-[9px] tracking-[0.26em] text-[#7A7670]/85 uppercase">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
              isTrackReady ? "bg-[#9E1212]" : "bg-[#7A7670]/50 animate-pulse"
            }`}
          />
          <span>
            {isTrackReady
              ? "TRILHA PRONTA · RECOMENDA-SE FONES"
              : "PREPARANDO TRILHA SONORA..."}
          </span>
        </div>
      </div>
    </div>
  );
}
