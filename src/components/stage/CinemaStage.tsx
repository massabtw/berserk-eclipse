"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getActForProgress, getSceneForProgress, type SceneDefinition } from "@/lib/acts";
import { audioEngine } from "@/lib/audioEngine";
import type { AtmosphereState } from "@/components/fx/AtmosphericCanvas";

gsap.registerPlugin(ScrollTrigger);

export interface StageTelemetry {
  progress: number;
  actIndex: number;
  scene: SceneDefinition;
  isLightPolarity: boolean;
}

export type StageChoreographer = (
  tl: gsap.core.Timeline,
  root: HTMLElement
) => void;

interface CinemaStageProps {
  isEntered: boolean;
  atmosphereRef: React.MutableRefObject<AtmosphereState>;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  onTelemetryChange: (telemetry: StageTelemetry) => void;
  onRestart: () => void;
  choreographers?: StageChoreographer[];
  children?: React.ReactNode;
}

/** Smoothly blend hex colors #050505 <-> #F0EDE6 for Scene 10 polarity flip */
function lerpColor(t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const r = Math.round(5 + (240 - 5) * c);
  const g = Math.round(5 + (237 - 5) * c);
  const b = Math.round(5 + (230 - 5) * c);
  return `rgb(${r}, ${g}, ${b})`;
}

export function CinemaStage({
  isEntered,
  atmosphereRef,
  progressBarRef,
  lenisRef,
  onTelemetryChange,
  onRestart,
  choreographers = [],
  children,
}: CinemaStageProps) {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const stageRootRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);

  const lastActRef = useRef(-1);
  const lastSceneIdRef = useRef("");
  const lastPolarityRef = useRef(false);

  // Trigger opening aperture reveal once Preloader starts dismissing
  useEffect(() => {
    if (!isEntered || !stageRootRef.current) return;
    const s1 = stageRootRef.current.querySelector<HTMLElement>(
      '[data-scene="scene-01"] [data-media-inner]'
    );
    if (s1) {
      gsap.fromTo(
        s1,
        {
          clipPath: "inset(44% 0% 44% 0%)",
          scale: 1.09,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1.04,
          duration: 1.35,
          ease: "power3.out",
          clearProps: "clipPath",
        }
      );
    }
  }, [isEntered]);

  // Lenis + Master ScrollTrigger + Mouse Parallax
  useEffect(() => {
    const track = scrollTrackRef.current;
    const stageRoot = stageRootRef.current;
    const parallaxEl = parallaxRef.current;
    const bgLayer = bgLayerRef.current;
    if (!track || !stageRoot || !parallaxEl || !bgLayer) return;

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

    // Subtle mouse parallax — ALWAYS active regardless of reduced-motion
    const xTo = gsap.quickTo(parallaxEl, "x", {
      duration: 0.9,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(parallaxEl, "y", {
      duration: 0.9,
      ease: "power3.out",
    });

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      xTo(nx * -10);
      yTo(ny * -7);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Master scrubbed timeline normalized across [0..1]
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));

            // 60fps direct progress hairline update without React re-render
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }

            const activeScene = getSceneForProgress(p);
            const activeAct = getActForProgress(p);

            // Background polarity interpolation for Scene 10 (Hill of Swords)
            let polarity = 0;
            if (p >= 0.79 && p < 0.835) {
              polarity = (p - 0.79) / 0.045;
            } else if (p >= 0.835 && p <= 0.892) {
              polarity = 1;
            } else if (p > 0.892 && p <= 0.935) {
              polarity = 1 - (p - 0.892) / 0.043;
            }
            bgLayer.style.backgroundColor = lerpColor(polarity);
            const isLight = polarity > 0.52;

            // Update grain & crimson pain edge vignette CSS vars directly
            document.documentElement.style.setProperty(
              "--grain-opacity",
              activeScene.grainOpacity.toFixed(3)
            );

            // Crimson pulse exclusively elevated on Scene 06 (0.445..0.545)
            let crimsonPulse = 0;
            if (p >= 0.445 && p <= 0.545) {
              const local = (p - 0.445) / 0.1;
              crimsonPulse = Math.sin(local * Math.PI) * 0.78;
            }
            document.documentElement.style.setProperty(
              "--crimson-pulse",
              crimsonPulse.toFixed(3)
            );

            // Update mutable canvas atmosphere state
            atmosphereRef.current = {
              mode: activeScene.atmosphere,
              intensity: activeScene.atmosphereIntensity,
            };

            // Trigger audio crossfade only on act boundary changes
            if (activeAct !== lastActRef.current) {
              lastActRef.current = activeAct;
              audioEngine.switchToAct(activeAct);
            }

            // Emit React telemetry only when discrete scene/act/polarity changes
            if (
              activeScene.id !== lastSceneIdRef.current ||
              isLight !== lastPolarityRef.current
            ) {
              lastSceneIdRef.current = activeScene.id;
              lastPolarityRef.current = isLight;
              onTelemetryChange({
                progress: p,
                actIndex: activeAct,
                scene: activeScene,
                isLightPolarity: isLight,
              });
            }
          },
        },
      });

      // Keep total timeline strictly normalized to duration 1.0
      tl.set({}, {}, 1.0);

      for (const build of choreographers) {
        build(tl, stageRoot);
      }

      // Refresh after images load so vertical pan heights are exact
      const imgs = stageRoot.querySelectorAll("img");
      imgs.forEach((img) => {
        if (!img.complete) {
          img.addEventListener("load", () => ScrollTrigger.refresh(), {
            once: true,
          });
        }
      });
    }, stageRoot);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      gsap.ticker.remove(tickerFn);
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.style.setProperty("--crimson-pulse", "0");
    };
  }, [atmosphereRef, choreographers, lenisRef, onTelemetryChange, progressBarRef]);

  // Attach restart handler via custom DOM event so Scene 11 button stays decoupled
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

      {/* Fixed full-viewport exhibition stage */}
      <div
        ref={bgLayerRef}
        className="fixed inset-0 z-10 overflow-hidden bg-[#050505]"
      >
        <div
          ref={parallaxRef}
          className="relative h-[calc(100%+20px)] w-[calc(100%+20px)] -translate-x-[10px] -translate-y-[10px] will-change-transform"
        >
          <div ref={stageRootRef} className="relative h-full w-full">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
