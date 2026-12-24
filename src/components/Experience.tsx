"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type Lenis from "lenis";
import { SCENES } from "@/lib/acts";
import { audioEngine } from "@/lib/audioEngine";
import { Preloader } from "@/components/ui/Preloader";
import { MinimalHud } from "@/components/ui/MinimalHud";
import {
  AtmosphericCanvas,
  type AtmosphereState,
} from "@/components/fx/AtmosphericCanvas";
import { FilmGrainOverlay } from "@/components/fx/FilmGrainOverlay";
import {
  CinemaStage,
  type StageTelemetry,
} from "@/components/stage/CinemaStage";
import { ActsOneTwo, choreographActsOneTwo } from "@/components/stage/ActsOneTwo";
import { ActThree, choreographActThree } from "@/components/stage/ActThree";
import { ActFour, choreographActFour } from "@/components/stage/ActFour";

const AUTOPLAY_PX_PER_SECOND = 110;

export function Experience() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [isEntered, setIsEntered] = useState(false);

  const [actIndex, setActIndex] = useState(0);
  const [sceneNumber, setSceneNumber] = useState(SCENES[0].number);
  const [isLightPolarity, setIsLightPolarity] = useState(false);
  const [isIntertitle, setIsIntertitle] = useState(false);
  const [isEpilogueActive, setIsEpilogueActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef(false);
  const atmosphereRef = useRef<AtmosphereState>({
    mode: SCENES[0].atmosphere,
    intensity: SCENES[0].atmosphereIntensity,
  });

  // Subscribe to mute status from audioEngine
  useEffect(() => {
    const unsub = audioEngine.subscribe((snap) => {
      setIsMuted(snap.isMuted);
    });
    return unsub;
  }, []);

  // Lock body scroll while Preloader is mounted
  useEffect(() => {
    if (showPreloader) {
      document.body.style.overflow = "hidden";
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showPreloader]);

  const stopAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      autoPlayRef.current = false;
      setIsAutoPlaying(false);
    }
  }, []);

  const handleEnter = useCallback(() => {
    // Synchronous audio gesture unlock + Track 1 start with 0.5s fade-in
    audioEngine.startOnUserGesture();

    // Hard reset scroll to absolute 0%
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });

    setIsEntered(true);
  }, []);

  const handleDismissComplete = useCallback(() => {
    setShowPreloader(false);
  }, []);

  const handleTelemetryChange = useCallback((t: StageTelemetry) => {
    setActIndex(t.actIndex);
    setSceneNumber(t.scene.number);
    setIsLightPolarity(t.isLightPolarity);
    setIsIntertitle(t.isIntertitle);
    setIsEpilogueActive(t.scene.id === "scene-11" && !t.isIntertitle);
  }, []);

  const handleRestart = useCallback(() => {
    stopAutoPlay();
    audioEngine.switchToAct(0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 2.6 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [stopAutoPlay]);

  const handleToggleMute = useCallback(() => {
    audioEngine.toggleMute();
  }, []);

  const handleToggleAutoPlay = useCallback(() => {
    setIsAutoPlaying((prev) => {
      const next = !prev;
      autoPlayRef.current = next;
      return next;
    });
  }, []);

  // Slow cinematic Auto-Play loop that yields immediately on user input
  useEffect(() => {
    if (!isAutoPlaying) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      if (!autoPlayRef.current) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const lenis = lenisRef.current;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      if (lenis && maxScroll > 0) {
        const current = lenis.scroll;
        if (current >= maxScroll - 2) {
          stopAutoPlay();
          return;
        }
        const next = Math.min(maxScroll, current + AUTOPLAY_PX_PER_SECOND * dt);
        lenis.scrollTo(next, { immediate: true });
      }

      rafId = window.requestAnimationFrame(step);
    };

    const onUserInterrupt = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target && target.closest("[data-hud-controls]")) return;
      stopAutoPlay();
    };

    const onKeyInterrupt = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        stopAutoPlay();
      }
    };

    rafId = window.requestAnimationFrame(step);
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("pointerdown", onUserInterrupt, { passive: true });
    window.addEventListener("keydown", onKeyInterrupt);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("pointerdown", onUserInterrupt);
      window.removeEventListener("keydown", onKeyInterrupt);
    };
  }, [isAutoPlaying, stopAutoPlay]);

  const choreographers = useMemo(
    () => [choreographActsOneTwo, choreographActThree, choreographActFour],
    []
  );

  return (
    <main className="relative min-h-screen w-full bg-black">
      <CinemaStage
        isEntered={isEntered}
        atmosphereRef={atmosphereRef}
        progressBarRef={progressBarRef}
        lenisRef={lenisRef}
        onTelemetryChange={handleTelemetryChange}
        onRestart={handleRestart}
        choreographers={choreographers}
      >
        <ActsOneTwo />
        <ActThree />
        <ActFour isEpilogueActive={isEpilogueActive} />
      </CinemaStage>

      {/* Multi-act atmospheric particles — always active */}
      <AtmosphericCanvas atmosphereRef={atmosphereRef} />

      {/* 35mm film grain & Scene 06 crimson pain vignette */}
      <FilmGrainOverlay />

      {/* Minimal brutalist HUD & 1px bass-reactive seismograph */}
      <MinimalHud
        visible={isEntered}
        actIndex={actIndex}
        sceneNumber={sceneNumber}
        isIntertitle={isIntertitle}
        isLightPolarity={isLightPolarity}
        isMuted={isMuted}
        isAutoPlaying={isAutoPlaying}
        progressBarRef={progressBarRef}
        onToggleMute={handleToggleMute}
        onToggleAutoPlay={handleToggleAutoPlay}
      />

      {/* Signature Brand of Sacrifice Preloader */}
      {showPreloader && (
        <Preloader
          onEnter={handleEnter}
          onDismissComplete={handleDismissComplete}
        />
      )}
    </main>
  );
}
