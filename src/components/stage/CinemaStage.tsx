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
  const sacrificeRef = useRef<HTMLElement>(null);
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

  // Smooth bass-energy rAF loop for Scene 03 outer crimson edge vignette
  useEffect(() => {
    let rafId = 0;
    let smooth = 0;

    const tick = () => {
      const raw = audioEngine.getBassEnergy();
      smooth = smooth * 0.85 + raw * 0.15;
      document.documentElement.style.setProperty(
        "--bass-energy",
        smooth.toFixed(4)
      );
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.documentElement.style.setProperty("--bass-energy", "0");
    };
  }, []);

  // Only decode/play videos close to current scroll window for rock-solid 60fps
  const syncVideoPlayback = useCallback((progress: number) => {
    const buffer = 0.022;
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

  // Slit aperture reveal on Scene 01 when Preloader dismisses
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

  // Lenis + Master 3200vh ScrollTrigger + subtle parallax
  useEffect(() => {
    const track = scrollTrackRef.current;
    const stageRoot = stageRootRef.current;
    const sacSection = sacrificeRef.current;
    const parallaxEl = parallaxRef.current;
    if (!track || !stageRoot || !sacSection || !parallaxEl) return;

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
          scrub: 1.3,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }

            syncVideoPlayback(p);

            // Direct deterministic opacity control for "EU SACRIFICO." (z-30 guaranteed visible!)
            let sacOpacity = 0;
            if (p >= RUPTURE_SACRIFICE.start && p < RUPTURE_SACRIFICE.holdStart) {
              sacOpacity =
                (p - RUPTURE_SACRIFICE.start) /
                (RUPTURE_SACRIFICE.holdStart - RUPTURE_SACRIFICE.start);
            } else if (
              p >= RUPTURE_SACRIFICE.holdStart &&
              p <= RUPTURE_SACRIFICE.holdEnd
            ) {
              sacOpacity = 1;
            } else if (
              p > RUPTURE_SACRIFICE.holdEnd &&
              p <= RUPTURE_SACRIFICE.end
            ) {
              sacOpacity =
                1 -
                (p - RUPTURE_SACRIFICE.holdEnd) /
                  (RUPTURE_SACRIFICE.end - RUPTURE_SACRIFICE.holdEnd);
            }
            sacSection.style.opacity = sacOpacity.toFixed(4);
            const sacScale =
              0.96 +
              Math.max(
                0,
                Math.min(
                  1,
                  (p - RUPTURE_SACRIFICE.start) /
                    (RUPTURE_SACRIFICE.end - RUPTURE_SACRIFICE.start)
                )
              ) *
                0.08;
            const sacHeading = sacSection.querySelector("h2");
            if (sacHeading) {
              sacHeading.style.transform = `scale(${sacScale.toFixed(4)})`;
            }

            // Scene 03 outer-edge crimson vignette (0.280..0.390)
            let eclipseEdge = 0;
            if (p >= 0.28 && p <= 0.39) {
              const local = (p - 0.28) / 0.11;
              eclipseEdge = Math.sin(local * Math.PI);
            }
            document.documentElement.style.setProperty(
              "--eclipse-edge",
              eclipseEdge.toFixed(3)
            );

            const activeAct = getActForProgress(p);
            const activeScene = getSceneForProgress(p);

            document.documentElement.style.setProperty(
              "--grain-opacity",
              activeScene ? activeScene.grainOpacity.toFixed(3) : "0.04"
            );

            atmosphereRef.current = {
              mode: activeScene ? activeScene.atmosphere : "none",
            };

            if (activeAct !== lastActRef.current) {
              lastActRef.current = activeAct;
              audioEngine.switchToAct(activeAct);
            }

            const isLight = Boolean(activeScene?.isLightPolarity);
            const isEpilogue = activeScene?.id === "scene-09";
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

      // Normalize total timeline strictly to 1.0
      tl.set({}, {}, 1.0);

      VIDEO_SCENES.forEach((scene, idx) => {
        const el = q(`[data-scene="${scene.id}"]`);
        const media = q(`[data-scene="${scene.id}"] [data-media-inner]`);
        const copy = q(`[data-copy="${scene.id}"]`);
        if (!el || !media) return;

        const dur = scene.scrollEnd - scene.scrollStart;
        const fadeIn = Math.min(0.015, dur * 0.15);
        const fadeOut = Math.min(0.014, dur * 0.14);

        // Almost imperceptible Ken Burns (scale 1.0 -> 1.05) on continuous videos
        if (scene.entryStyle !== "heavy") {
          tl.fromTo(
            media,
            { scale: 1.0 },
            { scale: 1.05, duration: dur, ease: "none" },
            scene.scrollStart
          );
        }

        // Scene entry
        if (idx === 0) {
          tl.set(el, { opacity: 1 }, 0);
        } else if (scene.entryStyle === "slash") {
          // Clean diagonal blade cut into Act III (Black Swordsman)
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
          // Clean hard emotional cut (03 Eclipse Wall & 08 White Silence)
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.004, ease: "none" },
            scene.scrollStart
          );
        } else if (scene.entryStyle === "heavy") {
          // Slight camera weight on Berserker Armor landing
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.008, ease: "power2.out" },
            scene.scrollStart
          );
          tl.fromTo(
            media,
            { scale: 1.07, y: 10 },
            { scale: 1.01, y: 0, duration: 0.025, ease: "power3.out" },
            scene.scrollStart
          );
          tl.to(
            media,
            { scale: 1.05, duration: Math.max(0.01, dur - 0.025), ease: "none" },
            scene.scrollStart + 0.025
          );
        } else {
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: fadeIn, ease: "power2.out" },
            scene.scrollStart
          );
        }

        // Subtitle reveal & exit
        if (copy) {
          if (idx === 0) {
            tl.to(
              copy,
              { opacity: 0, y: -8, duration: 0.014, ease: "power2.in" },
              scene.scrollEnd - 0.02
            );
          } else if (idx === VIDEO_SCENES.length - 1) {
            tl.fromTo(
              copy,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: 0.02, ease: "power2.out" },
              scene.scrollStart + 0.016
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

        // Scene exit (final epilogue remains open)
        if (idx < VIDEO_SCENES.length - 1) {
          const hardOut =
            scene.id === "scene-02" ||
            scene.id === "scene-04" ||
            scene.id === "scene-07";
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
    }, stageRoot);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      gsap.ticker.remove(tickerFn);
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.style.setProperty("--eclipse-edge", "0");
    };
  }, [atmosphereRef, lenisRef, onTelemetryChange, progressBarRef, syncVideoPlayback]);

  useEffect(() => {
    const handler = () => onRestart();
    window.addEventListener("berserk:restart", handler);
    return () => window.removeEventListener("berserk:restart", handler);
  }, [onRestart]);

  return (
    <div className="relative w-full">
      {/* 3200vh invisible scroll choreography track */}
      <div
        ref={scrollTrackRef}
        className="relative h-[3200vh] w-full"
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
                isEpilogue={scene.id === "scene-09"}
                isEpilogueActive={isEpilogueActive}
                registerVideo={registerVideo}
              />
            ))}
          </div>
        </div>
      </div>

      {/*
        GUARANTEED VISIBLE SILENCE RUPTURE CARD ("EU SACRIFICO.")
        Rendered at z-30 — above ALL videos, particles (z-20), vignette (z-[21]) and grain (z-[22])!
        Opacity is driven deterministically in ScrollTrigger onUpdate (zero GSAP stacking bugs).
      */}
      <section
        ref={sacrificeRef}
        data-scene="intertitle-sacrifice"
        aria-label="Eu sacrifico"
        className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-black px-6"
        style={{ opacity: 0 }}
      >
        <h2
          className="sacrifice-breath font-display text-center font-normal text-[#B81818] tracking-[0.3em] pl-[0.3em] will-change-transform"
          style={{ fontSize: "clamp(2rem, 5vw, 4.8rem)" }}
        >
          {RUPTURE_SACRIFICE.text}
        </h2>
      </section>
    </div>
  );
}
