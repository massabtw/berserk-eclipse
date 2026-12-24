"use client";

import React from "react";
import gsap from "gsap";
import { SCENES } from "@/lib/acts";
import {
  ScreenPanFrame,
  WideEchoPanFrame,
  WidescreenFrame,
} from "./SceneFrame";

const getScene = (id: string) => {
  const s = SCENES.find((item) => item.id === id);
  if (!s) throw new Error(`Missing scene definition: ${id}`);
  return s;
};

/**
 * Acts I & II v2 visual layers:
 * - 01 Bonfire (100vw x 100vh slit reveal + solid dark bottom scrim)
 * - 02 Castle (mix-blend-screen over #000000 + upward pan from bones to castle)
 * - 03 Snow Duel (100vw x 100vh + deep black bottom scrim for crisp white legibility)
 * - RUPTURE 1: "EU SACRIFICO." alone in pure #000000 silence (~5.2% of timeline)
 * - 04 Eclipse Color (100vw x 100vh torn slit reveal + contrast/saturation + bass crimson halo)
 * - 05 Femto (monumental wide downward pan + blurred dark echo behind)
 * - 06 Guts Eclipse (monumental wide downward pan + bass blood vignette)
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
      {/* ── SCENE 01: Bonfire of Dreams ── */}
      <WidescreenFrame
        id={s01.id}
        label="Cena 01 — Fogueira dos Sonhos"
        src={s01.src}
        alt={s01.alt}
        initiallyVisible
        priority
      >
        <div
          data-copy="scene-01"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-black/95 via-black/55 to-transparent px-6 pt-32 pb-[10vh] text-center"
        >
          <span className="mb-3 font-mono text-[10px] tracking-[0.42em] text-[#EAE6DF]/70 uppercase">
            {s01.kicker}
          </span>
          <h2 className="font-display text-4xl font-normal tracking-[0.34em] text-[#F2EFE9] pl-[0.34em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)] md:text-6xl">
            {s01.title}
          </h2>
          <p className="mt-4 max-w-xl font-serif text-lg italic tracking-[0.04em] text-[#F2EFE9]/92 drop-shadow-[0_2px_16px_rgba(0,0,0,0.98)] md:text-2xl">
            {s01.epigraph}
          </p>
        </div>
      </WidescreenFrame>

      {/* ── SCENE 02: The Castle (mix-blend-screen over pure #000000) ── */}
      <ScreenPanFrame
        id={s02.id}
        label="Cena 02 — O Castelo"
        src={s02.src}
        alt={s02.alt}
        widthClass="w-[78vw] max-w-[1150px]"
        imgFilter="contrast(1.18)"
        priority
      >
        <div
          data-copy="scene-02"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black via-black/80 to-transparent px-6 pt-28 pb-[10vh] text-center opacity-0"
        >
          <p className="max-w-lg font-serif text-xl italic tracking-[0.04em] text-[#F2EFE9]/95 drop-shadow-[0_4px_22px_rgba(0,0,0,1)] md:text-3xl">
            {s02.epigraph}
          </p>
        </div>
      </ScreenPanFrame>

      {/* ── SCENE 03: Snow Duel (deep black bottom scrim for 100% legibility over snow) ── */}
      <WidescreenFrame
        id={s03.id}
        label="Cena 03 — Duelo na Neve"
        src={s03.src}
        alt={s03.alt}
        objectPosition="50% 70%"
      >
        <div
          data-copy="scene-03"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black via-black/75 to-transparent px-6 pt-24 pb-12 text-center opacity-0"
        >
          <p className="max-w-xl font-serif text-xl italic tracking-[0.04em] text-[#F2EFE9] drop-shadow-[0_2px_18px_rgba(0,0,0,1)] md:text-3xl">
            {s03.epigraph}
          </p>
        </div>
      </WidescreenFrame>

      {/* ── RUPTURE INTERTITLE 1: "EU SACRIFICO." alone in pure #000000 ── */}
      <section
        data-scene="intertitle-sacrifice"
        aria-label="Ruptura — Eu Sacrifico"
        className="pointer-events-none fixed inset-0 flex items-center justify-center bg-black px-6 opacity-0"
      >
        <h2
          data-copy="intertitle-sacrifice"
          className="sacrifice-glow font-display text-center font-normal text-[#C81919] tracking-[0.28em] pl-[0.28em] will-change-transform"
          style={{ fontSize: "clamp(2.4rem, 6vw, 5.5rem)" }}
        >
          EU SACRIFICO.
        </h2>
      </section>

      {/* ── SCENE 04: Eclipse Color (sole color shock) ── */}
      <WidescreenFrame
        id={s04.id}
        label="Cena 04 — O Eclipse"
        src={s04.src}
        alt={s04.alt}
        imgFilter="contrast(1.12) saturate(1.15)"
        vignette="eclipse"
      >
        <div
          data-copy="scene-04"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-black/92 via-black/45 to-transparent px-6 pt-24 pb-[10vh] text-center opacity-0"
        >
          <span className="mb-3 font-mono text-[10px] tracking-[0.44em] text-[#C81919] uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] md:text-[11px]">
            {s04.kicker}
          </span>
          <h2 className="font-display text-4xl font-normal tracking-[0.34em] text-[#F2EFE9] pl-[0.34em] drop-shadow-[0_6px_32px_rgba(0,0,0,0.98)] md:text-6xl">
            {s04.title}
          </h2>
        </div>
      </WidescreenFrame>

      {/* ── SCENE 05: Femto (monumental wide downward pan + dark blurred echo) ── */}
      <WideEchoPanFrame
        id={s05.id}
        label="Cena 05 — Femto"
        src={s05.src}
        alt={s05.alt}
        widthClass="w-[86vw] max-w-[1250px]"
      >
        <div
          data-copy="scene-05"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center bg-gradient-to-t from-black/90 via-black/35 to-transparent px-6 pt-16 pb-9 text-center opacity-0"
        >
          <span className="font-mono text-[10px] tracking-[0.42em] text-[#EAE6DF]/75 uppercase">
            ATO II // FEMTO
          </span>
        </div>
      </WideEchoPanFrame>

      {/* ── SCENE 06: Guts Eclipse (monumental wide downward pan + bass blood vignette) ── */}
      <WideEchoPanFrame
        id={s06.id}
        label="Cena 06 — A Queda"
        src={s06.src}
        alt={s06.alt}
        widthClass="w-[84vw] max-w-[1200px]"
      />
    </>
  );
}

function panDistance(el: HTMLElement): number {
  return Math.max(0, el.offsetHeight - window.innerHeight);
}

/**
 * GSAP master timeline choreography for Acts I & II (0.000 -> 0.598).
 * Clean separation between every adjacent scene — zero muddy overlap.
 */
export function choreographActsOneTwo(
  tl: gsap.core.Timeline,
  root: HTMLElement
): void {
  const q = (sel: string) => root.querySelector<HTMLElement>(sel);

  // ── SCENE 01: Bonfire of Dreams (0.000 -> 0.088) ──
  const s1 = q('[data-scene="scene-01"]');
  const s1Media = q('[data-scene="scene-01"] [data-media-inner]');
  const s1Copy = q('[data-copy="scene-01"]');
  if (s1 && s1Media && s1Copy) {
    tl.fromTo(
      s1Media,
      { scale: 1.0 },
      { scale: 1.08, duration: 0.088, ease: "none" },
      0.0
    );
    tl.to(s1Copy, { opacity: 0, y: -18, duration: 0.018, ease: "power2.in" }, 0.066);
    tl.to(s1, { opacity: 0, duration: 0.012, ease: "power2.inOut" }, 0.076);
  }

  // ── SCENE 02: The Castle (0.092 -> 0.184) — upward screen-blended pan ──
  const s2 = q('[data-scene="scene-02"]');
  const s2Pan = q('[data-scene="scene-02"] [data-pan-inner]');
  const s2Copy = q('[data-copy="scene-02"]');
  if (s2 && s2Pan && s2Copy) {
    tl.fromTo(
      s2,
      { opacity: 0 },
      { opacity: 1, duration: 0.012, ease: "power2.out" },
      0.092
    );
    tl.fromTo(
      s2Pan,
      { y: () => -panDistance(s2Pan) },
      { y: 0, duration: 0.092, ease: "none" },
      0.092
    );
    tl.fromTo(
      s2Copy,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.018, ease: "power2.out" },
      0.112
    );
    tl.to(s2Copy, { opacity: 0, y: -12, duration: 0.014, ease: "power2.in" }, 0.162);
    tl.to(s2, { opacity: 0, duration: 0.012, ease: "power2.inOut" }, 0.172);
  }

  // ── SCENE 03: Snow Duel (0.188 -> 0.270) — hard cut to black at end ──
  const s3 = q('[data-scene="scene-03"]');
  const s3Media = q('[data-scene="scene-03"] [data-media-inner]');
  const s3Copy = q('[data-copy="scene-03"]');
  if (s3 && s3Media && s3Copy) {
    tl.set(s3Media, { transformOrigin: "58% 30%" }, 0.186);
    tl.fromTo(
      s3,
      { opacity: 0 },
      { opacity: 1, duration: 0.014, ease: "power2.out" },
      0.188
    );
    tl.fromTo(
      s3Media,
      { scale: 1.0 },
      { scale: 1.12, duration: 0.082, ease: "none" },
      0.188
    );
    tl.fromTo(
      s3Copy,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.016, ease: "power2.out" },
      0.204
    );
    tl.to(s3Copy, { opacity: 0, duration: 0.01, ease: "power2.in" }, 0.258);
    // Hard emotional cut to pure #000000 silence
    tl.to(s3, { opacity: 0, duration: 0.004, ease: "none" }, 0.268);
  }

  // ── RUPTURE 1: "EU SACRIFICO." (0.274 -> 0.326, ~5.2% of timeline) ──
  const r1 = q('[data-scene="intertitle-sacrifice"]');
  const r1Copy = q('[data-copy="intertitle-sacrifice"]');
  if (r1 && r1Copy) {
    tl.fromTo(
      r1,
      { opacity: 0 },
      { opacity: 1, duration: 0.012, ease: "power2.out" },
      0.275
    );
    tl.fromTo(
      r1Copy,
      { scale: 0.94, opacity: 0 },
      { scale: 1.05, opacity: 1, duration: 0.045, ease: "power1.out" },
      0.276
    );
    // Sharp tear out right as the Eclipse rips open
    tl.to(r1, { opacity: 0, duration: 0.004, ease: "none" }, 0.322);
  }

  // ── SCENE 04: Eclipse Color (0.326 -> 0.412) — slit tear reveal ──
  const s4 = q('[data-scene="scene-04"]');
  const s4Media = q('[data-scene="scene-04"] [data-media-inner]');
  const s4Copy = q('[data-copy="scene-04"]');
  if (s4 && s4Media && s4Copy) {
    tl.set(s4Media, { transformOrigin: "50% 18%" }, 0.324);
    tl.set(s4, { opacity: 1 }, 0.326);
    tl.fromTo(
      s4Media,
      { clipPath: "inset(44% 0% 44% 0%)", scale: 1.08 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1.02,
        duration: 0.018,
        ease: "power3.out",
      },
      0.326
    );
    tl.to(s4Media, { scale: 1.15, duration: 0.068, ease: "none" }, 0.344);
    tl.fromTo(
      s4Copy,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.016, ease: "power2.out" },
      0.348
    );
    tl.to(s4Copy, { opacity: 0, duration: 0.012, ease: "power2.in" }, 0.39);
    tl.to(s4, { opacity: 0, duration: 0.012, ease: "power2.inOut" }, 0.4);
  }

  // ── SCENE 05: Femto (0.416 -> 0.506) — heavy downward pan ──
  const s5 = q('[data-scene="scene-05"]');
  const s5Pan = q('[data-scene="scene-05"] [data-pan-inner]');
  const s5Copy = q('[data-copy="scene-05"]');
  if (s5 && s5Pan) {
    tl.fromTo(
      s5,
      { opacity: 0 },
      { opacity: 1, duration: 0.012, ease: "power2.out" },
      0.416
    );
    tl.fromTo(
      s5Pan,
      { y: 0 },
      { y: () => -panDistance(s5Pan), duration: 0.088, ease: "none" },
      0.416
    );
    if (s5Copy) {
      tl.fromTo(
        s5Copy,
        { opacity: 0 },
        { opacity: 1, duration: 0.016, ease: "power2.out" },
        0.464
      );
      tl.to(s5Copy, { opacity: 0, duration: 0.01, ease: "power2.in" }, 0.494);
    }
    tl.to(s5, { opacity: 0, duration: 0.012, ease: "power2.inOut" }, 0.494);
  }

  // ── SCENE 06: Guts Eclipse (0.510 -> 0.598) — downward pan + blood vignette ──
  const s6 = q('[data-scene="scene-06"]');
  const s6Pan = q('[data-scene="scene-06"] [data-pan-inner]');
  if (s6 && s6Pan) {
    tl.fromTo(
      s6,
      { opacity: 0 },
      { opacity: 1, duration: 0.012, ease: "power2.out" },
      0.51
    );
    tl.fromTo(
      s6Pan,
      { y: 0 },
      { y: () => -panDistance(s6Pan), duration: 0.086, ease: "none" },
      0.51
    );
    // Hard blade cut out into Act III slash
    tl.to(s6, { opacity: 0, duration: 0.004, ease: "none" }, 0.596);
  }
}
