"use client";

import React from "react";
import gsap from "gsap";
import { SCENES } from "@/lib/acts";
import { SceneFrame } from "./SceneFrame";

const getScene = (id: string) => {
  const s = SCENES.find((item) => item.id === id);
  if (!s) throw new Error(`Missing scene definition: ${id}`);
  return s;
};

interface ActsThreeFourProps {
  /** Enables pointer events on the Epilogue restart button only when Scene 11 is active */
  isEpilogueActive: boolean;
}

/**
 * Acts III & IV visual layers:
 * - Act III (A Fúria): 07 Black Swordsman (left monolith), 08 Giant Brand (downward pan), 09 Berserker Armor (right monolith + impact shake)
 * - Act IV (O Lutador): 10 Hill of Swords (#F0EDE6 white polarity flip), 11 Moon Epilogue (unrotated)
 */
export function ActsThreeFour({ isEpilogueActive }: ActsThreeFourProps) {
  const s07 = getScene("scene-07");
  const s08 = getScene("scene-08");
  const s09 = getScene("scene-09");
  const s10 = getScene("scene-10");
  const s11 = getScene("scene-11");

  const handleRestartClick = () => {
    window.dispatchEvent(new CustomEvent("berserk:restart"));
  };

  return (
    <>
      {/* SCENE 07 — The Black Swordsman (left gallery monolith) */}
      <SceneFrame scene={s07}>
        <div
          data-copy="scene-07"
          className="order-2 flex flex-col justify-center opacity-0 md:col-span-6 md:pl-8 lg:pl-14"
        >
          <span className="mb-4 font-mono text-[10px] tracking-[0.4em] text-[#9E1212] uppercase">
            {s07.kicker}
          </span>
          <h2 className="font-display text-3xl font-normal leading-[1.15] tracking-[0.22em] text-[#EAE6DF] md:text-5xl lg:text-6xl">
            {s07.title}
          </h2>
          <div className="my-6 h-px w-16 bg-[#EAE6DF]/25" />
          <p className="max-w-md font-serif text-lg italic leading-relaxed text-[#EAE6DF]/85 md:text-2xl">
            &ldquo;{s07.epigraph}&rdquo;
          </p>
        </div>
      </SceneFrame>

      {/* SCENE 08 — Giant Brand of Sacrifice (downward pan + crimson glow behind Brand) */}
      <SceneFrame
        scene={s08}
        backdropGlow={
          <div
            data-brand-glow="scene-08"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[12vh] h-[64vh] w-[min(92vw,760px)] -translate-x-1/2 rounded-full opacity-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(158, 18, 18, 0.34) 0%, rgba(120, 10, 10, 0.14) 42%, rgba(5, 5, 5, 0) 72%)",
            }}
          />
        }
      />

      {/* SCENE 09 — Berserker Armor (right monolith + deterministic impact shake) */}
      <SceneFrame scene={s09}>
        <div
          data-copy="scene-09"
          className="order-2 flex flex-col items-start justify-center opacity-0 md:order-1 md:col-span-6 md:items-end md:pr-8 md:text-right lg:pr-14"
        >
          <span className="mb-4 font-mono text-[10px] tracking-[0.38em] text-[#9E1212] uppercase">
            ARMADURA BERSERKER
          </span>
          <div className="mb-6 h-px w-16 bg-[#9E1212]/60" />
          <p className="max-w-md font-serif text-xl italic leading-relaxed text-[#EAE6DF]/92 md:text-3xl">
            &ldquo;{s09.epigraph}&rdquo;
          </p>
        </div>
      </SceneFrame>

      {/* SCENE 10 — Hill of Swords (total polarity inversion to #F0EDE6) */}
      <SceneFrame scene={s10}>
        <div
          data-copy="scene-10"
          className="pointer-events-none absolute inset-x-0 bottom-[10vh] flex flex-col items-center px-6 text-center opacity-0"
        >
          <span className="mb-2.5 font-mono text-[10px] tracking-[0.4em] text-[#4A4742] uppercase">
            {s10.kicker}
          </span>
          <h2 className="font-display text-3xl font-normal tracking-[0.3em] text-[#0A0A0A] pl-[0.3em] md:text-5xl">
            {s10.title}
          </h2>
        </div>
      </SceneFrame>

      {/* SCENE 11 — Moon Epilogue (UNROTATED, serenity & restart) */}
      <SceneFrame scene={s11}>
        <div
          data-copy="scene-11"
          className="order-2 flex flex-col items-start justify-center opacity-0 md:col-span-6 md:pl-8 lg:pl-14"
        >
          <span className="mb-4 font-mono text-[10px] tracking-[0.4em] text-[#7A7670] uppercase">
            {s11.kicker}
          </span>
          <div className="mb-6 h-px w-14 bg-[#EAE6DF]/25" />
          <p className="max-w-md font-serif text-2xl italic leading-snug text-[#EAE6DF]/95 md:text-4xl">
            {s11.epigraph}
          </p>

          <button
            type="button"
            onClick={handleRestartClick}
            className={`group relative mt-12 border border-[#EAE6DF]/25 bg-transparent px-8 py-3.5 font-mono text-[10px] tracking-[0.32em] text-[#EAE6DF] uppercase transition-all duration-500 hover:border-[#9E1212] hover:bg-[#9E1212]/10 focus:outline-none focus-visible:border-[#9E1212] ${
              isEpilogueActive
                ? "pointer-events-auto cursor-pointer"
                : "pointer-events-none"
            }`}
          >
            <span className="relative z-10">REINICIAR CRÔNICA</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#9E1212] transition-transform duration-500 group-hover:scale-x-100"
            />
          </button>

          <p className="mt-8 font-mono text-[9px] tracking-[0.26em] text-[#7A7670]/70 uppercase">
            EM MEMÓRIA DE KENTARO MIURA · 1966–2021
          </p>
        </div>
      </SceneFrame>
    </>
  );
}

function panDistance(el: HTMLElement): number {
  return Math.max(0, el.offsetHeight - window.innerHeight);
}

/**
 * GSAP master timeline choreography for Acts III & IV (progress 0.540 -> 1.000).
 */
export function choreographActsThreeFour(
  tl: gsap.core.Timeline,
  root: HTMLElement
): void {
  const q = (sel: string) => root.querySelector<HTMLElement>(sel);

  // ── SCENE 07: The Black Swordsman (0.540 -> 0.635) ──
  const s7 = q('[data-scene="scene-07"]');
  const s7Media = q('[data-scene="scene-07"] [data-media-inner]');
  const s7Copy = q('[data-copy="scene-07"]');
  if (s7 && s7Media && s7Copy) {
    tl.fromTo(
      s7,
      { opacity: 0 },
      { opacity: 1, duration: 0.02, ease: "power2.out" },
      0.538
    );
    tl.fromTo(
      s7Media,
      { y: 40, scale: 0.96 },
      { y: -18, scale: 1.0, duration: 0.095, ease: "none" },
      0.538
    );
    tl.fromTo(
      s7Copy,
      { opacity: 0, x: 28 },
      { opacity: 1, x: 0, duration: 0.026, ease: "power2.out" },
      0.556
    );
    tl.to(s7Copy, { opacity: 0, y: -14, duration: 0.018, ease: "power2.in" }, 0.608);
    tl.to(s7, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.62);
  }

  // ── SCENE 08: Giant Brand (0.625 -> 0.725) — downward pan ──
  const s8 = q('[data-scene="scene-08"]');
  const s8Pan = q('[data-scene="scene-08"] [data-pan-inner]');
  const s8Glow = q('[data-brand-glow="scene-08"]');
  if (s8 && s8Pan) {
    tl.fromTo(
      s8,
      { opacity: 0 },
      { opacity: 1, duration: 0.018, ease: "power2.out" },
      0.624
    );
    tl.fromTo(
      s8Pan,
      { y: 0 },
      { y: () => -panDistance(s8Pan), duration: 0.098, ease: "none" },
      0.624
    );
    if (s8Glow) {
      tl.fromTo(
        s8Glow,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1.08, duration: 0.036, ease: "power2.out" },
        0.626
      );
      tl.to(s8Glow, { opacity: 0.12, duration: 0.045, ease: "power1.in" }, 0.672);
    }
    tl.to(s8, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.71);
  }

  // ── SCENE 09: Berserker Armor (0.715 -> 0.815) — heavy impact + micro-shake ──
  const s9 = q('[data-scene="scene-09"]');
  const s9Media = q('[data-scene="scene-09"] [data-media-inner]');
  const s9Plate = q('[data-scene="scene-09"] [data-plate-box]');
  const s9Copy = q('[data-copy="scene-09"]');
  if (s9 && s9Media && s9Copy) {
    tl.fromTo(
      s9,
      { opacity: 0 },
      { opacity: 1, duration: 0.016, ease: "power3.out" },
      0.714
    );
    tl.fromTo(
      s9Media,
      { scale: 1.12, y: 26 },
      { scale: 1.0, y: 0, duration: 0.03, ease: "power4.out" },
      0.714
    );
    // Deterministic dampened micro-camera-shake on heavy armor landing
    if (s9Plate) {
      tl.to(
        s9Plate,
        {
          keyframes: [
            { x: -11, y: 7, duration: 0.004 },
            { x: 10, y: -6, duration: 0.004 },
            { x: -7, y: 5, duration: 0.004 },
            { x: 6, y: -3, duration: 0.004 },
            { x: -3, y: 2, duration: 0.004 },
            { x: 2, y: -1, duration: 0.004 },
            { x: 0, y: 0, duration: 0.004 },
          ],
          ease: "none",
        },
        0.732
      );
    }
    tl.fromTo(
      s9Copy,
      { opacity: 0, x: -24 },
      { opacity: 1, x: 0, duration: 0.022, ease: "power2.out" },
      0.736
    );
    tl.to(s9Copy, { opacity: 0, y: -12, duration: 0.018, ease: "power2.in" }, 0.786);
    tl.to(s9, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.798);
  }

  // ── SCENE 10: Hill of Swords (0.810 -> 0.910) — white polarity flip ──
  const s10 = q('[data-scene="scene-10"]');
  const s10Media = q('[data-scene="scene-10"] [data-media-inner]');
  const s10Copy = q('[data-copy="scene-10"]');
  if (s10 && s10Media && s10Copy) {
    tl.fromTo(
      s10,
      { opacity: 0 },
      { opacity: 1, duration: 0.026, ease: "power2.out" },
      0.812
    );
    tl.fromTo(
      s10Media,
      { scale: 0.97, y: 14 },
      { scale: 1.03, y: -12, duration: 0.095, ease: "none" },
      0.812
    );
    tl.fromTo(
      s10Copy,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.024, ease: "power2.out" },
      0.834
    );
    tl.to(s10Copy, { opacity: 0, y: -12, duration: 0.018, ease: "power2.in" }, 0.884);
    tl.to(s10, { opacity: 0, duration: 0.026, ease: "power2.inOut" }, 0.892);
  }

  // ── SCENE 11: Moon Epilogue (0.900 -> 1.000) — UNROTATED ──
  const s11 = q('[data-scene="scene-11"]');
  const s11Media = q('[data-scene="scene-11"] [data-media-inner]');
  const s11Copy = q('[data-copy="scene-11"]');
  if (s11 && s11Media && s11Copy) {
    tl.fromTo(
      s11,
      { opacity: 0 },
      { opacity: 1, duration: 0.028, ease: "power2.out" },
      0.908
    );
    tl.fromTo(
      s11Media,
      { scale: 0.97, y: 20 },
      { scale: 1.0, y: 0, duration: 0.072, ease: "power2.out" },
      0.908
    );
    tl.fromTo(
      s11Copy,
      { opacity: 0, x: 22 },
      { opacity: 1, x: 0, duration: 0.032, ease: "power2.out" },
      0.928
    );
  }
}
