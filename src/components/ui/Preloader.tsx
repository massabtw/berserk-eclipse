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
  const contentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    // Immediately preload Track 1 without blocking on Tracks 2-4
    audioEngine.preloadInitialTrack();

    const vid = videoRef.current;
    if (vid) {
      vid.playbackRate = 0.55;
      void vid.play().catch(() => {});
    }
  }, []);

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.playbackRate = 0.55;
    }
  };

  const handleEnter = () => {
    if (isLeaving) return;
    setIsLeaving(true);

    // Synchronous AudioContext resume + Track 1 start inside user gesture
    onEnter();

    const tl = gsap.timeline({
      onComplete: onDismissComplete,
    });

    if (contentRef.current) {
      tl.to(
        contentRef.current,
        {
          opacity: 0,
          y: -12,
          duration: 0.7,
          ease: "power2.inOut",
        },
        0
      );
    }

    if (containerRef.current) {
      tl.to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.95,
          ease: "power2.inOut",
        },
        0.18
      );
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleEnter}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleEnter();
        }
      }}
      aria-label="Entrar na experiência Berserk"
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-black select-none focus:outline-none"
    >
      {/* Atmospheric slow-motion hooded-rain video backdrop */}
      <video
        ref={videoRef}
        src="/media/01-hooded-rain.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onLoadedMetadata={handleLoadedMetadata}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full scale-105 object-cover opacity-[0.24] blur-[2px]"
      />

      {/* Heavy dark cinema vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.72) 60%, rgba(0,0,0,0.96) 100%)",
        }}
      />

      {/* Minimal organic serif & display center composition */}
      <div
        ref={contentRef}
        className="relative z-10 flex max-w-2xl flex-col items-center px-8 text-center"
      >
        <span className="font-serif text-xs tracking-[0.5em] text-white/25 pl-[0.5em]">
          ベルセルク
        </span>

        <h1 className="mt-5 font-display text-4xl font-normal tracking-[0.34em] text-[#EAE6DF] pl-[0.34em] md:text-6xl">
          BERSERK
        </h1>

        <p className="mt-7 max-w-xl font-serif text-base italic leading-relaxed text-white/60 md:text-xl">
          &ldquo;Neste mundo, o destino da humanidade é controlado por alguma lei
          transcendental?&rdquo;
        </p>

        <span className="group mt-14 inline-flex flex-col items-center gap-2.5 font-serif text-lg italic tracking-[0.18em] text-[#EAE6DF]/85 transition-colors duration-500 hover:text-[#EAE6DF] md:text-xl">
          <span>Entrar</span>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-white/30 transition-all duration-700 group-hover:w-20 group-hover:bg-white/75"
          />
        </span>
      </div>
    </div>
  );
}
