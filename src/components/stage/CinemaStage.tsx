"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  getActForProgress,
  getSceneForProgress,
  type SceneDefinition,
} from "@/lib/acts";
import { audioEngine } from "@/lib/audioEngine";
import type { AtmosphereState } from "@/components/fx/AtmosphericCanvas";

gsap.registerPlugin(ScrollTrigger);

export interface StageTelemetry {
  progress: number;
  actIndex: number;
  scene: SceneDefinition;
  isIntertitle: boolean;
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

/** Pure #000000 <-> pure #FFFFFF polarity blend */
function lerpBW(t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const v = Math.round(255 * c);
  return `rgb(${v}, ${v}, ${v})`;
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
  const lastIntertitleRef = useRef(false);

  // Smooth audio-reactive --bass-energy CSS custom property loop (zero React re-renders)
  useEffect(() => {
    let rafId = 0;
    let smooth = 0;

    const tick = () => {
      const raw = audioEngine.getBassEnergy();
      smooth = smooth * 0.86 + raw * 0.14;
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

  // Dramatic cinematic slit opening on Scene 01 once Preloader starts dismissing
  useEffect(() => {
    if (!isEntered || !stageRootRef.current) return;
    const s1 = stageRootRef.current.querySelector<HTMLElement>(
      '[data-scene="scene-01"] [data-media-inner]'
    );
    if (s1) {
      gsap.fromTo(
        s1,
        {
          clipPath: "inset(46% 0% 46% 0%)",
          scale: 1.08,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1.0,
          duration: 1.45,
          ease: "power3.out",
          clearProps: "clipPath",
        }
      );
    }
  }, [isEntered]);

  // Lenis + Master 3600vh ScrollTrigger + Mouse Parallax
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
      wheelMultiplier: 0.7,
      lerp: 0.06,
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

    // Subtle mouse parallax — ALWAYS active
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

    const ctx = gsap.context(() => {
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

            const activeScene = getSceneForProgress(p);
            const activeAct = getActForProgress(p);
            const isIntertitle =
              (p >= 0.274 && p < 0.326) || (p >= 0.6 && p < 0.638);

            // Polarity flip: SHARP cut into PURE #FFFFFF at 0.894 for Scene 10,
            // slow nocturnal dissolve back to PURE #000000 across 0.946 -> 0.968 for Scene 11
            let polarity = 0;
            if (p >= 0.892 && p < 0.896) {
              polarity = (p - 0.892) / 0.004;
            } else if (p >= 0.896 && p <= 0.946) {
              polarity = 1;
            } else if (p > 0.946 && p <= 0.968) {
              polarity = 1 - (p - 0.946) / 0.022;
            }
            bgLayer.style.backgroundColor = lerpBW(polarity);
            const isLight = polarity > 0.5;

            // Film grain opacity
            document.documentElement.style.setProperty(
              "--grain-opacity",
              activeScene.grainOpacity.toFixed(3)
            );

            // Scene 04 Eclipse bass-reactive crimson halo (0.326..0.412)
            let eclipseHalo = 0;
            if (p >= 0.326 && p <= 0.412) {
              const local = (p - 0.326) / 0.086;
              eclipseHalo = Math.sin(local * Math.PI);
            }
            document.documentElement.style.setProperty(
              "--eclipse-halo",
              eclipseHalo.toFixed(3)
            );

            // Scene 06 blood vignette pulsing with bass (0.510..0.598)
            let crimsonPulse = 0;
            if (p >= 0.51 && p <= 0.598) {
              const local = (p - 0.51) / 0.088;
              crimsonPulse = Math.sin(local * Math.PI);
            }
            document.documentElement.style.setProperty(
              "--crimson-pulse",
              crimsonPulse.toFixed(3)
            );

            // Particle atmosphere state
            atmosphereRef.current = {
              mode: isIntertitle ? "crimson-ash" : activeScene.atmosphere,
              intensity: isIntertitle ? 0.6 : activeScene.atmosphereIntensity,
            };

            // Audio crossfade at exact act boundaries
            if (activeAct !== lastActRef.current) {
              lastActRef.current = activeAct;
              audioEngine.switchToAct(activeAct);
            }

            if (
              activeScene.id !== lastSceneIdRef.current ||
              isLight !== lastPolarityRef.current ||
              isIntertitle !== lastIntertitleRef.current
            ) {
              lastSceneIdRef.current = activeScene.id;
              lastPolarityRef.current = isLight;
              lastIntertitleRef.current = isIntertitle;
              onTelemetryChange({
                progress: p,
                actIndex: activeAct,
                scene: activeScene,
                isIntertitle,
                isLightPolarity: isLight,
              });
            }
          },
        },
      });

      // Normalize total timeline strictly to 1.0
      tl.set({}, {}, 1.0);

      for (const build of choreographers) {
        build(tl, stageRoot);
      }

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
      document.documentElement.style.setProperty("--eclipse-halo", "0");
    };
  }, [atmosphereRef, choreographers, lenisRef, onTelemetryChange, progressBarRef]);

  useEffect(() => {
    const handler = () => onRestart();
    window.addEventListener("berserk:restart", handler);
    return () => window.removeEventListener("berserk:restart", handler);
  }, [onRestart]);

  return (
    <div className="relative w-full">
      {/* 3600vh invisible scroll choreography track */}
      <div
        ref={scrollTrackRef}
        className="relative h-[3600vh] w-full"
        aria-hidden="true"
      />

      {/* Fixed full-viewport exhibition stage — pure #000000 base */}
      <div
        ref={bgLayerRef}
        className="fixed inset-0 z-10 overflow-hidden bg-black"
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
