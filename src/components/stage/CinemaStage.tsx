"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  getActForProgress,
  getSceneForProgress,
  RUPTURE_SACRIFICE,
  VIDEO_SCENES,
} from "@/lib/acts";
import { audioEngine } from "@/lib/audioEngine";
import type { AtmosphereState } from "@/components/fx/AtmosphericCanvas";
import { VideoScene } from "./VideoScene";

gsap.registerPlugin(ScrollTrigger);

export interface StageTelemetry {
  isLightPolarity: boolean;
  isEpilogueActive: boolean;
}

interface CinemaStageProps {
  isEntered: boolean;
  isEpilogueActive: boolean;
  atmosphereRef: React.MutableRefObject<AtmosphereState>;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  onTelemetryChange: (telemetry: StageTelemetry) => void;
  onRestart: () => void;
}

export function CinemaStage({
  isEntered,
  isEpilogueActive,
  atmosphereRef,
  progressBarRef,
  lenisRef,
  onTelemetryChange,
  onRestart,
}: CinemaStageProps) {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const stageRootRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const videoMapRef = useRef(new Map<string, HTMLVideoElement>());

  const lastActRef = useRef(-1);
  const lastLightRef = useRef(false);
  const lastEpilogueRef = useRef(false);

  const registerVideo = useCallback(
    (id: string, el: HTMLVideoElement | null) => {
      if (el) {
        videoMapRef.current.set(id, el);
        const def = VIDEO_SCENES.find((s) => s.id === id);
        if (def) el.playbackRate = def.playbackRate;
      } else {
        videoMapRef.current.delete(id);
      }
    },
    []
  );

  // Play only visible video layers, pause hidden ones for rock-solid 60fps
  const syncVideoPlayback = useCallback((progress: number) => {
    const buffer = 0.018;
    for (const scene of VIDEO_SCENES) {
      const vid = videoMapRef.current.get(scene.id);
      if (!vid) continue;
      const isNear =
        progress >= scene.scrollStart - buffer &&
        progress <= scene.scrollEnd + buffer;
      if (isNear) {
        if (vid.playbackRate !== scene.playbackRate) {
          vid.playbackRate = scene.playbackRate;
        }
        if (vid.paused) {
          void vid.play().catch(() => {});
        }
      } else if (!vid.paused) {
        vid.pause();
      }
    }
  }, []);

  // Horizontal slit aperture opening on Scene 01 when Preloader fades out
  useEffect(() => {
    if (!isEntered || !stageRootRef.current) return;
    syncVideoPlayback(0);

    const s1Media = stageRootRef.current.querySelector<HTMLElement>(
      '[data-scene="scene-01"] [data-media-inner]'
    );
    if (s1Media) {
      gsap.fromTo(
        s1Media,
        { clipPath: "inset(46% 0% 46% 0%)", scale: 1.06 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1.0,
          duration: 1.4,
          ease: "power3.out",
          clearProps: "clipPath",
        }
      );
    }
  }, [isEntered, syncVideoPlayback]);

  // Lenis + Master 3400vh ScrollTrigger + subtle mouse parallax
  useEffect(() => {
    const track = scrollTrackRef.current;
    const stageRoot = stageRootRef.current;
    const parallaxEl = parallaxRef.current;
    if (!track || !stageRoot || !parallaxEl) return;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      wheelMultiplier: 0.72,
      lerp: 0.065,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true, force: true });

    lenis.on("scroll", ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Subtle organic camera parallax — always active
    const xTo = gsap.quickTo(parallaxEl, "x", {
      duration: 1.0,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(parallaxEl, "y", {
      duration: 1.0,
      ease: "power3.out",
    });

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      xTo(nx * -8);
      yTo(ny * -5);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const ctx = gsap.context(() => {
      const q = (sel: string) => stageRoot.querySelector<HTMLElement>(sel);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.35,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }

            syncVideoPlayback(p);

            const activeAct = getActForProgress(p);
            const activeScene = getSceneForProgress(p);

            document.documentElement.style.setProperty(
              "--grain-opacity",
              activeScene ? activeScene.grainOpacity.toFixed(3) : "0.045"
            );

            atmosphereRef.current = {
              mode: activeScene ? activeScene.atmosphere : "none",
            };

            if (activeAct !== lastActRef.current) {
              lastActRef.current = activeAct;
              audioEngine.switchToAct(activeAct);
            }

            const isLight = Boolean(activeScene?.isLightPolarity);
            const isEpilogue = activeScene?.id === "scene-10";
            if (
              isLight !== lastLightRef.current ||
              isEpilogue !== lastEpilogueRef.current
            ) {
              lastLightRef.current = isLight;
              lastEpilogueRef.current = isEpilogue;
              onTelemetryChange({
                isLightPolarity: isLight,
                isEpilogueActive: isEpilogue,
              });
            }
          },
        },
      });

      // Strictly normalize master timeline length to 1.0
      tl.set({}, {}, 1.0);

      // Build clean, non-overlapping cinema choreography for all 10 videos
      VIDEO_SCENES.forEach((scene, idx) => {
        const el = q(`[data-scene="${scene.id}"]`);
        const media = q(`[data-scene="${scene.id}"] [data-media-inner]`);
        const copy = q(`[data-copy="${scene.id}"]`);
        if (!el || !media) return;

        const dur = scene.scrollEnd - scene.scrollStart;
        const fadeIn = Math.min(0.014, dur * 0.16);
        const fadeOut = Math.min(0.012, dur * 0.14);

        // Scene entry
        if (idx === 0) {
          // Scene 01 is already visible at frame 0 (slit animation plays on enter)
          tl.set(el, { opacity: 1 }, 0);
        } else if (scene.entryStyle === "slash") {
          // Clean diagonal blade cut introducing Act III (My Brother)
          tl.set(el, { opacity: 1 }, scene.scrollStart);
          tl.fromTo(
            el,
            { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" },
            {
              clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
              duration: 0.018,
              ease: "power3.out",
            },
            scene.scrollStart
          );
        } else if (scene.entryStyle === "cut") {
          // Clean hard emotional cut (04 Eclipse & 09 White Silence)
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.004, ease: "none" },
            scene.scrollStart
          );
        } else if (scene.entryStyle === "heavy") {
          // Subtle heavy armor weight without exaggerated shake
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.008, ease: "power2.out" },
            scene.scrollStart
          );
          tl.fromTo(
            media,
            { scale: 1.07, y: 12 },
            { scale: 1.0, y: 0, duration: 0.026, ease: "power3.out" },
            scene.scrollStart
          );
        } else {
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: fadeIn, ease: "power2.out" },
            scene.scrollStart
          );
        }

        // Subtitle timing
        if (copy) {
          if (idx === 0) {
            tl.to(
              copy,
              { opacity: 0, y: -10, duration: 0.014, ease: "power2.in" },
              scene.scrollEnd - 0.02
            );
          } else if (idx === VIDEO_SCENES.length - 1) {
            tl.fromTo(
              copy,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.022, ease: "power2.out" },
              scene.scrollStart + 0.018
            );
          } else {
            tl.fromTo(
              copy,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.014, ease: "power2.out" },
              scene.scrollStart + 0.012
            );
            tl.to(
              copy,
              { opacity: 0, duration: 0.01, ease: "power2.in" },
              scene.scrollEnd - 0.016
            );
          }
        }

        // Scene exit (keep final epilogue open at 100%)
        if (idx < VIDEO_SCENES.length - 1) {
          const hardOut =
            scene.id === "scene-03" || scene.id === "scene-08";
          tl.to(
            el,
            {
              opacity: 0,
              duration: hardOut ? 0.004 : fadeOut,
              ease: hardOut ? "none" : "power2.inOut",
            },
            scene.scrollEnd - (hardOut ? 0.004 : fadeOut)
          );
        }
      });

      // Silence rupture intertitle: "EU SACRIFICO." (0.275 -> 0.328)
      const sacEl = q('[data-scene="intertitle-sacrifice"]');
      const sacCopy = q('[data-copy="intertitle-sacrifice"]');
      if (sacEl && sacCopy) {
        tl.fromTo(
          sacEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.008, ease: "power2.out" },
          RUPTURE_SACRIFICE.start
        );
        tl.fromTo(
          sacCopy,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1.03, duration: 0.044, ease: "power1.out" },
          RUPTURE_SACRIFICE.start + 0.002
        );
        tl.to(
          sacEl,
          { opacity: 0, duration: 0.004, ease: "none" },
          RUPTURE_SACRIFICE.end - 0.004
        );
      }
    }, stageRoot);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      gsap.ticker.remove(tickerFn);
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [atmosphereRef, lenisRef, onTelemetryChange, progressBarRef, syncVideoPlayback]);

  useEffect(() => {
    const handler = () => onRestart();
    window.addEventListener("berserk:restart", handler);
    return () => window.removeEventListener("berserk:restart", handler);
  }, [onRestart]);

  return (
    <div className="relative w-full">
      {/* 3400vh invisible scroll choreography track */}
      <div
        ref={scrollTrackRef}
        className="relative h-[3400vh] w-full"
        aria-hidden="true"
      />

      {/* Fixed fullscreen 16:9 cinema stage */}
      <div className="fixed inset-0 z-10 overflow-hidden bg-black">
        <div
          ref={parallaxRef}
          className="relative h-[calc(100%+16px)] w-[calc(100%+16px)] -translate-x-[8px] -translate-y-[8px] will-change-transform"
        >
          <div ref={stageRootRef} className="relative h-full w-full">
            {VIDEO_SCENES.map((scene, index) => (
              <VideoScene
                key={scene.id}
                scene={scene}
                initiallyVisible={index === 0}
                isEpilogue={scene.id === "scene-10"}
                isEpilogueActive={isEpilogueActive}
                registerVideo={registerVideo}
              />
            ))}

            {/* Silence Rupture Card between Act I and Act II */}
            <section
              data-scene="intertitle-sacrifice"
              aria-label="Eu sacrifico"
              className="pointer-events-none fixed inset-0 flex items-center justify-center bg-black px-6 opacity-0"
            >
              <h2
                data-copy="intertitle-sacrifice"
                className="font-display text-center font-normal text-[#B81818] tracking-[0.28em] pl-[0.28em] will-change-transform"
                style={{ fontSize: "clamp(2.2rem, 5.5vw, 5rem)" }}
              >
                {RUPTURE_SACRIFICE.text}
              </h2>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
