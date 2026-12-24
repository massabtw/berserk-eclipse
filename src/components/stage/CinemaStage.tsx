"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CODA_TIMING,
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
}

interface CinemaStageProps {
  isEntered: boolean;
  atmosphereRef: React.MutableRefObject<AtmosphereState>;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  onTelemetryChange: (telemetry: StageTelemetry) => void;
  onRestart: () => void;
}

/** Envelope helper: fade + blur(6px -> 0) + y(10px -> 0) -> hold -> clean exit */
function beatEnvelope(
  p: number,
  inStart: number,
  holdStart: number,
  holdEnd: number,
  outEnd: number
): { opacity: number; blurPx: number; yPx: number } {
  if (p < inStart || p > outEnd) {
    return { opacity: 0, blurPx: 6, yPx: 10 };
  }
  if (p < holdStart) {
    const t = (p - inStart) / (holdStart - inStart);
    const eased = 1 - Math.pow(1 - t, 2);
    return {
      opacity: eased,
      blurPx: (1 - eased) * 6,
      yPx: (1 - eased) * 10,
    };
  }
  if (p <= holdEnd) {
    return { opacity: 1, blurPx: 0, yPx: 0 };
  }
  const t = (p - holdEnd) / (outEnd - holdEnd);
  return {
    opacity: 1 - t,
    blurPx: t * 5,
    yPx: -t * 8,
  };
}

/** Final beat envelope: fades in and stays permanently visible at 100% scroll */
function finalBeatEnvelope(
  p: number,
  inStart: number,
  holdStart: number
): { opacity: number; blurPx: number; yPx: number } {
  if (p < inStart) return { opacity: 0, blurPx: 6, yPx: 10 };
  if (p >= holdStart) return { opacity: 1, blurPx: 0, yPx: 0 };
  const t = (p - inStart) / (holdStart - inStart);
  const eased = 1 - Math.pow(1 - t, 2);
  return {
    opacity: eased,
    blurPx: (1 - eased) * 6,
    yPx: (1 - eased) * 10,
  };
}

function applyBeatStyle(
  el: HTMLElement | null,
  env: { opacity: number; blurPx: number; yPx: number }
): void {
  if (!el) return;
  el.style.opacity = env.opacity.toFixed(4);
  el.style.filter = env.blurPx > 0.05 ? `blur(${env.blurPx.toFixed(2)}px)` : "none";
  el.style.transform = `translate3d(0, ${env.yPx.toFixed(2)}px, 0)`;
}

export function CinemaStage({
  isEntered,
  atmosphereRef,
  progressBarRef,
  lenisRef,
  onTelemetryChange,
  onRestart,
}: CinemaStageProps) {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const stageRootRef = useRef<HTMLDivElement>(null);
  const sacrificeRef = useRef<HTMLElement>(null);
  const codaRef = useRef<HTMLElement>(null);
  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const restartBtnRef = useRef<HTMLButtonElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const videoMapRef = useRef(new Map<string, HTMLVideoElement>());

  const lastActRef = useRef(-1);
  const lastLightRef = useRef(false);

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

  // Lenis + Master 4000vh ScrollTrigger
  useEffect(() => {
    const track = scrollTrackRef.current;
    const stageRoot = stageRootRef.current;
    const sacSection = sacrificeRef.current;
    const codaSection = codaRef.current;
    const parallaxEl = parallaxRef.current;
    if (!track || !stageRoot || !sacSection || !codaSection || !parallaxEl) {
      return;
    }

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

            // 1. "EU SACRIFICO." intertitle (z-30 guaranteed visible)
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

            // 2. 3-Beat Black Cinema Coda (z-30 pure #000000, symmetrical to sacrifice intertitle)
            let codaBg = 0;
            if (p >= CODA_TIMING.backdropStart && p < CODA_TIMING.backdropFull) {
              codaBg =
                (p - CODA_TIMING.backdropStart) /
                (CODA_TIMING.backdropFull - CODA_TIMING.backdropStart);
            } else if (p >= CODA_TIMING.backdropFull) {
              codaBg = 1;
            }
            codaSection.style.opacity = codaBg.toFixed(4);

            applyBeatStyle(
              beat1Ref.current,
              beatEnvelope(
                p,
                CODA_TIMING.beat1.inStart,
                CODA_TIMING.beat1.holdStart,
                CODA_TIMING.beat1.holdEnd,
                CODA_TIMING.beat1.outEnd
              )
            );
            applyBeatStyle(
              beat2Ref.current,
              beatEnvelope(
                p,
                CODA_TIMING.beat2.inStart,
                CODA_TIMING.beat2.holdStart,
                CODA_TIMING.beat2.holdEnd,
                CODA_TIMING.beat2.outEnd
              )
            );
            applyBeatStyle(
              beat3Ref.current,
              finalBeatEnvelope(
                p,
                CODA_TIMING.beat3.inStart,
                CODA_TIMING.beat3.holdStart
              )
            );

            // Delayed "Recomeçar" link inside final 3% of scroll
            const restartBtn = restartBtnRef.current;
            if (restartBtn) {
              let rOp = 0;
              if (p >= CODA_TIMING.beat3.restartIn) {
                rOp = Math.min(
                  1,
                  (p - CODA_TIMING.beat3.restartIn) /
                    (CODA_TIMING.beat3.restartFull - CODA_TIMING.beat3.restartIn)
                );
              }
              restartBtn.style.opacity = rOp.toFixed(4);
              restartBtn.style.pointerEvents = rOp > 0.2 ? "auto" : "none";
            }

            // 3. Scene 03 outer-edge crimson vignette (0.224..0.312)
            let eclipseEdge = 0;
            if (p >= 0.224 && p <= 0.312) {
              const local = (p - 0.224) / 0.088;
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
              activeScene ? activeScene.grainOpacity.toFixed(3) : "0.0"
            );

            atmosphereRef.current = {
              mode: activeScene ? activeScene.atmosphere : "none",
            };

            if (activeAct !== lastActRef.current) {
              lastActRef.current = activeAct;
              audioEngine.switchToAct(activeAct);
            }

            const isLight = Boolean(activeScene?.isLightPolarity);
            if (isLight !== lastLightRef.current) {
              lastLightRef.current = isLight;
              onTelemetryChange({ isLightPolarity: isLight });
            }
          },
        },
      });

      tl.set({}, {}, 1.0);

      VIDEO_SCENES.forEach((scene, idx) => {
        const el = q(`[data-scene="${scene.id}"]`);
        const media = q(`[data-scene="${scene.id}"] [data-media-inner]`);
        const copy = q(`[data-copy="${scene.id}"]`);
        if (!el || !media) return;

        const dur = scene.scrollEnd - scene.scrollStart;
        const fadeIn = Math.min(0.014, dur * 0.16);
        const fadeOut = Math.min(0.014, dur * 0.16);

        // Slow subtle Ken Burns (Scene 10 uses 1.0 -> 1.04)
        const targetScale = scene.id === "scene-10" ? 1.04 : 1.05;
        if (scene.entryStyle !== "heavy") {
          tl.fromTo(
            media,
            { scale: 1.0 },
            { scale: targetScale, duration: dur, ease: "none" },
            scene.scrollStart
          );
        }

        if (idx === 0) {
          tl.set(el, { opacity: 1 }, 0);
        } else if (scene.entryStyle === "slash") {
          tl.set(el, { opacity: 1 }, scene.scrollStart);
          tl.fromTo(
            el,
            { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" },
            {
              clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
              duration: 0.015,
              ease: "power3.out",
            },
            scene.scrollStart
          );
        } else if (scene.entryStyle === "cut") {
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.004, ease: "none" },
            scene.scrollStart
          );
        } else if (scene.entryStyle === "heavy") {
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: 0.008, ease: "power2.out" },
            scene.scrollStart
          );
          tl.fromTo(
            media,
            { scale: 1.07, y: 10 },
            { scale: 1.01, y: 0, duration: 0.02, ease: "power3.out" },
            scene.scrollStart
          );
          tl.to(
            media,
            { scale: 1.05, duration: Math.max(0.01, dur - 0.02), ease: "none" },
            scene.scrollStart + 0.02
          );
        } else {
          tl.fromTo(
            el,
            { opacity: 0 },
            { opacity: 1, duration: fadeIn, ease: "power2.out" },
            scene.scrollStart
          );
        }

        if (copy) {
          if (idx === 0) {
            tl.to(
              copy,
              { opacity: 0, y: -8, duration: 0.012, ease: "power2.in" },
              scene.scrollEnd - 0.016
            );
          } else {
            tl.fromTo(
              copy,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.012, ease: "power2.out" },
              scene.scrollStart + 0.01
            );
            tl.to(
              copy,
              { opacity: 0, duration: 0.01, ease: "power2.in" },
              scene.scrollEnd - 0.014
            );
          }
        }

        // Scene exit (Scene 10 dissolves cleanly into pure black Coda)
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
      {/* 4000vh invisible scroll choreography track */}
      <div
        ref={scrollTrackRef}
        className="relative h-[4000vh] w-full"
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
                registerVideo={registerVideo}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Rupture Intertitle: "EU SACRIFICO." (z-30 guaranteed visible) */}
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

      {/* 3-Beat Black Cinema Coda (z-30 pure #000000 — symmetrical to sacrifice intertitle) */}
      <section
        ref={codaRef}
        data-scene="coda-black"
        aria-label="Coda final"
        className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-black px-8"
        style={{ opacity: 0 }}
      >
        {/* Beat 1 */}
        <div
          ref={beat1Ref}
          className="absolute inset-0 flex items-center justify-center px-8 text-center will-change-transform"
          style={{ opacity: 0 }}
        >
          <p className="max-w-2xl font-serif text-xl italic leading-relaxed text-[#EAE6DF]/90 md:text-3xl">
            Ele nunca pediu para carregar tanto ferro. Nunca quis virar uma fera.
          </p>
        </div>

        {/* Beat 2 */}
        <div
          ref={beat2Ref}
          className="absolute inset-0 flex items-center justify-center px-8 text-center will-change-transform"
          style={{ opacity: 0 }}
        >
          <p className="max-w-2xl font-serif text-xl italic leading-relaxed text-[#EAE6DF]/90 md:text-3xl">
            Carrega os mortos em cada passo — e sangra em silêncio por quem ainda
            ficou.
          </p>
        </div>

        {/* Beat 3 — Definitive Closing (stays fixed at 100% scroll) */}
        <div
          ref={beat3Ref}
          className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center will-change-transform"
          style={{ opacity: 0 }}
        >
          <p className="max-w-2xl font-serif text-lg italic leading-relaxed text-[#EAE6DF]/65 md:text-2xl">
            No fim, a maior coragem nunca foi matar monstros —
          </p>
          <h2
            className="mt-5 font-display font-normal text-[#EAE6DF] tracking-[0.24em] pl-[0.24em] leading-snug"
            style={{ fontSize: "clamp(1.35rem, 3.2vw, 2.75rem)" }}
          >
            FOI CONTINUAR SENDO HUMANO.
          </h2>

          <button
            ref={restartBtnRef}
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("berserk:restart"))}
            style={{ opacity: 0, pointerEvents: "none" }}
            className="group mt-14 inline-flex cursor-pointer flex-col items-center gap-1.5 bg-transparent font-serif text-sm italic tracking-[0.16em] text-white/45 transition-colors duration-500 hover:text-white/95 focus:outline-none md:text-base"
          >
            <span>Recomeçar</span>
            <span
              aria-hidden="true"
              className="h-px w-0 bg-white/75 transition-all duration-500 group-hover:w-full"
            />
          </button>
        </div>
      </section>
    </div>
  );
}
