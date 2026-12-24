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

/**
 * Acts I & II visual layers:
 * - Act I (O Sonho): 01 Bonfire, 02 The Castle (upward pan), 03 Snow Duel
 * - Act II (O Eclipse): 04 Eclipse Color, 05 Femto (downward pan), 06 Guts Eclipse (downward pan)
 */
export function ActsOneTwo() {
  const s01 = getScene("scene-01");
  const s02 = getScene("scene-02");
  const s03 = getScene("scene-03");
  const s04 = getScene("scene-04");
  const s05 = getScene("scene-05");
  const s06 = getScene("scene-06");

  return (
    <>
      {/* SCENE 01 — Bonfire of Dreams (visible at frame 0) */}
      <SceneFrame scene={s01} initiallyVisible priority>
        <div
          data-copy="scene-01"
          className="pointer-events-none absolute inset-x-0 bottom-[11vh] flex flex-col items-center px-6 text-center"
        >
          <span className="mb-3 font-mono text-[10px] tracking-[0.38em] text-[#7A7670] uppercase">
            {s01.kicker}
          </span>
          <h2 className="font-display text-4xl font-normal tracking-[0.32em] text-[#EAE6DF] pl-[0.32em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] md:text-6xl">
            {s01.title}
          </h2>
          <p className="mt-4 max-w-xl font-serif text-lg italic tracking-[0.04em] text-[#EAE6DF]/88 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] md:text-2xl">
            {s01.epigraph}
          </p>
        </div>
      </SceneFrame>

      {/* SCENE 02 — The Castle (vertical pan bottom -> top) */}
      <SceneFrame scene={s02} priority>
        <div
          data-copy="scene-02"
          className="pointer-events-none absolute inset-x-0 bottom-[12vh] flex justify-center px-6 text-center opacity-0"
        >
          <p className="max-w-lg font-serif text-xl italic tracking-[0.04em] text-[#EAE6DF]/92 drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] md:text-3xl">
            {s02.epigraph}
          </p>
        </div>
      </SceneFrame>

      {/* SCENE 03 — Snow Duel (full widescreen spread) */}
      <SceneFrame scene={s03}>
        <div
          data-copy="scene-03"
          className="pointer-events-none absolute inset-x-0 bottom-[12vh] flex justify-center px-6 text-center opacity-0"
        >
          <p className="max-w-xl font-serif text-xl italic tracking-[0.04em] text-[#EAE6DF] drop-shadow-[0_4px_22px_rgba(0,0,0,0.98)] md:text-3xl">
            {s03.epigraph}
          </p>
        </div>
      </SceneFrame>

      {/* SCENE 04 — Eclipse Color (sole color shock) */}
      <SceneFrame scene={s04}>
        <div
          data-copy="scene-04"
          className="pointer-events-none absolute inset-x-0 bottom-[14vh] flex flex-col items-center px-6 text-center opacity-0"
        >
          <span className="mb-3 font-mono text-[10px] tracking-[0.42em] text-[#9E1212] uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] md:text-[11px]">
            {s04.kicker}
          </span>
          <h2 className="font-display text-4xl font-normal tracking-[0.34em] text-[#EAE6DF] pl-[0.34em] drop-shadow-[0_6px_32px_rgba(0,0,0,0.95)] md:text-6xl">
            {s04.title}
          </h2>
        </div>
      </SceneFrame>

      {/* SCENE 05 — Femto (vertical pan top -> bottom) */}
      <SceneFrame scene={s05}>
        <div
          data-copy="scene-05"
          className="pointer-events-none absolute inset-x-0 bottom-[14vh] flex justify-center px-6 text-center opacity-0"
        >
          <p className="font-serif text-2xl italic tracking-[0.16em] text-[#9E1212] drop-shadow-[0_4px_24px_rgba(0,0,0,0.98)] md:text-4xl">
            {s05.epigraph}
          </p>
        </div>
      </SceneFrame>

      {/* SCENE 06 — Guts Eclipse (vertical pan top -> bottom + crimson edge pulse) */}
      <SceneFrame scene={s06} />
    </>
  );
}

/** Compute vertical pan overflow distance for a vertical-pan inner column */
function panDistance(el: HTMLElement): number {
  return Math.max(0, el.offsetHeight - window.innerHeight);
}

/**
 * GSAP master timeline choreography for Acts I & II (progress 0.000 -> 0.545).
 */
export function choreographActsOneTwo(
  tl: gsap.core.Timeline,
  root: HTMLElement
): void {
  const q = (sel: string) => root.querySelector<HTMLElement>(sel);

  // ── SCENE 01: Bonfire of Dreams (0.000 -> 0.095) ──
  const s1 = q('[data-scene="scene-01"]');
  const s1Media = q('[data-scene="scene-01"] [data-media-inner]');
  const s1Copy = q('[data-copy="scene-01"]');
  if (s1 && s1Media && s1Copy) {
    tl.fromTo(
      s1Media,
      { scale: 1.04 },
      { scale: 1.13, duration: 0.095, ease: "none" },
      0.0
    );
    tl.to(s1Copy, { opacity: 0, y: -22, duration: 0.025, ease: "power2.in" }, 0.062);
    tl.to(s1, { opacity: 0, duration: 0.022, ease: "power2.inOut" }, 0.075);
  }

  // ── SCENE 02: The Castle (0.085 -> 0.185) — upward pan (bones -> castle) ──
  const s2 = q('[data-scene="scene-02"]');
  const s2Pan = q('[data-scene="scene-02"] [data-pan-inner]');
  const s2Copy = q('[data-copy="scene-02"]');
  if (s2 && s2Pan && s2Copy) {
    tl.fromTo(
      s2,
      { opacity: 0 },
      { opacity: 1, duration: 0.018, ease: "power2.out" },
      0.082
    );
    tl.fromTo(
      s2Pan,
      { y: () => -panDistance(s2Pan) },
      { y: 0, duration: 0.098, ease: "none" },
      0.082
    );
    tl.fromTo(
      s2Copy,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.022, ease: "power2.out" },
      0.105
    );
    tl.to(s2Copy, { opacity: 0, y: -16, duration: 0.02, ease: "power2.in" }, 0.158);
    tl.to(s2, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.17);
  }

  // ── SCENE 03: Snow Duel (0.175 -> 0.275) ──
  const s3 = q('[data-scene="scene-03"]');
  const s3Media = q('[data-scene="scene-03"] [data-media-inner]');
  const s3Copy = q('[data-copy="scene-03"]');
  if (s3 && s3Media && s3Copy) {
    tl.set(s3Media, { transformOrigin: "58% 30%" }, 0.17);
    tl.fromTo(
      s3,
      { opacity: 0 },
      { opacity: 1, duration: 0.018, ease: "power2.out" },
      0.172
    );
    tl.fromTo(
      s3Media,
      { scale: 1.0 },
      { scale: 1.14, duration: 0.103, ease: "none" },
      0.172
    );
    tl.fromTo(
      s3Copy,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.022, ease: "power2.out" },
      0.196
    );
    tl.to(s3Copy, { opacity: 0, y: -14, duration: 0.018, ease: "power2.in" }, 0.246);
    tl.to(s3, { opacity: 0, duration: 0.022, ease: "power2.inOut" }, 0.258);
  }

  // ── SCENE 04: Eclipse Color (0.270 -> 0.365) — sole color shock ──
  const s4 = q('[data-scene="scene-04"]');
  const s4Media = q('[data-scene="scene-04"] [data-media-inner]');
  const s4Copy = q('[data-copy="scene-04"]');
  if (s4 && s4Media && s4Copy) {
    tl.set(s4Media, { transformOrigin: "50% 16%" }, 0.265);
    tl.fromTo(
      s4,
      { opacity: 0 },
      { opacity: 1, duration: 0.022, ease: "power3.out" },
      0.268
    );
    tl.fromTo(
      s4Media,
      { scale: 1.02 },
      { scale: 1.16, duration: 0.097, ease: "none" },
      0.268
    );
    tl.fromTo(
      s4Copy,
      { opacity: 0, y: 20, letterSpacing: "0.08em" },
      { opacity: 1, y: 0, letterSpacing: "0em", duration: 0.024, ease: "power2.out" },
      0.292
    );
    tl.to(s4Copy, { opacity: 0, y: -16, duration: 0.018, ease: "power2.in" }, 0.338);
    tl.to(s4, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.35);
  }

  // ── SCENE 05: Femto (0.355 -> 0.455) — downward pan (Black Sun -> Femto) ──
  const s5 = q('[data-scene="scene-05"]');
  const s5Pan = q('[data-scene="scene-05"] [data-pan-inner]');
  const s5Copy = q('[data-copy="scene-05"]');
  if (s5 && s5Pan && s5Copy) {
    tl.fromTo(
      s5,
      { opacity: 0 },
      { opacity: 1, duration: 0.018, ease: "power2.out" },
      0.354
    );
    tl.fromTo(
      s5Pan,
      { y: 0 },
      { y: () => -panDistance(s5Pan), duration: 0.098, ease: "none" },
      0.354
    );
    // "Eu sacrifico." enters near the bottom reveal of Femto
    tl.fromTo(
      s5Copy,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.022, ease: "power2.out" },
      0.408
    );
    tl.to(s5Copy, { opacity: 0, duration: 0.014, ease: "power2.in" }, 0.44);
    tl.to(s5, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.442);
  }

  // ── SCENE 06: Guts Eclipse (0.445 -> 0.545) — downward pan (God Hand -> Guts) ──
  const s6 = q('[data-scene="scene-06"]');
  const s6Pan = q('[data-scene="scene-06"] [data-pan-inner]');
  if (s6 && s6Pan) {
    tl.fromTo(
      s6,
      { opacity: 0 },
      { opacity: 1, duration: 0.018, ease: "power2.out" },
      0.444
    );
    tl.fromTo(
      s6Pan,
      { y: 0 },
      { y: () => -panDistance(s6Pan), duration: 0.098, ease: "none" },
      0.444
    );
    tl.to(s6, { opacity: 0, duration: 0.02, ease: "power2.inOut" }, 0.53);
  }
}
