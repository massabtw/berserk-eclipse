"use client";

import React from "react";
import gsap from "gsap";
import { SCENES } from "@/lib/acts";
import { ScreenPanFrame } from "./SceneFrame";

const getScene = (id: string) => {
  const s = SCENES.find((item) => item.id === id);
  if (!s) throw new Error(`Missing scene definition: ${id}`);
  return s;
};

/**
 * Act III v2 visual layers:
 * - RUPTURE 2: Diagonal Blade Slash transition ("ATO III // A FÚRIA")
 * - 07 Black Swordsman: Crimson radial backdrop + mix-blend-multiply on the transformed wrapper
 *   so white paper disappears 100% into the crimson serigraphy (zero isolated stacking context!).
 * - 08 Giant Brand: Pure #000000 + bass-reactive crimson core + mix-blend-screen downward pan
 * - 09 Berserker Armor: Pulsing crimson-fury backdrop + mix-blend-multiply on the transformed wrapper
 *   + deterministic micro-shake on heavy armor landing.
 */
export function ActThree() {
  const s07 = getScene("scene-07");
  const s08 = getScene("scene-08");
  const s09 = getScene("scene-09");

  return (
    <>
      {/* ── RUPTURE INTERTITLE 2: Diagonal Blade Slash ("ATO III // A FÚRIA") ── */}
      <section
        data-scene="intertitle-fury"
        aria-label="Ruptura — Ato III: A Fúria"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden bg-black opacity-0"
      >
        {/* Diagonal steel/crimson blade glint */}
        <div
          data-slash-line
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-[160vmax] -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] opacity-0"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(200,25,25,0.4) 22%, #F2EFE9 48%, #FFFFFF 50%, #F2EFE9 52%, rgba(200,25,25,0.4) 78%, transparent 100%)",
            boxShadow: "0 0 18px rgba(200, 25, 25, 0.85)",
          }}
        />

        <div
          data-copy="intertitle-fury"
          className="relative z-10 flex flex-col items-center px-6 text-center opacity-0"
        >
          <h2 className="font-display text-3xl font-normal tracking-[0.34em] text-[#F2EFE9] pl-[0.34em] md:text-5xl">
            ATO III // A FÚRIA
          </h2>
          <div className="mt-5 h-px w-28 bg-[#C81919]" />
        </div>
      </section>

      {/* ── SCENE 07: The Black Swordsman — True Crimson Multiply Serigraphy ── */}
      <section
        data-scene={s07.id}
        aria-label="Cena 07 — O Espadachim Negro"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden opacity-0"
        style={{
          background:
            "radial-gradient(circle at 38% 50%, #A81414 0%, #6B0A0A 45%, #120202 100%)",
        }}
      >
        {/* IMPORTANT: mix-blend-multiply lives ON [data-media-inner] itself (same stacking context as section bg!) */}
        <div
          data-media-inner
          className="pointer-events-none absolute inset-y-0 left-0 flex w-full items-end justify-center mix-blend-multiply will-change-transform md:w-[60%] md:justify-start md:pl-8 lg:pl-14"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s07.src}
            alt={s07.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="feather-bottom-soft h-[56vh] w-auto max-w-[90vw] object-contain select-none md:h-[94vh] md:max-w-[56vw]"
            style={{
              filter: "contrast(1.25) brightness(1.08)",
            }}
          />
        </div>

        {/* Right: Bone-white editorial typography on clean deep crimson */}
        <div
          data-copy="scene-07"
          className="pointer-events-none relative z-10 ml-auto flex w-full max-w-[1520px] flex-col justify-end px-6 pb-14 opacity-0 md:w-[50%] md:justify-center md:px-10 md:pb-0 lg:w-[46%] lg:pr-16"
        >
          <span className="mb-3 font-mono text-[10px] tracking-[0.4em] text-[#F2EFE9]/75 uppercase">
            {s07.kicker}
          </span>
          <h2
            className="font-display font-normal leading-[1.12] tracking-[0.14em] text-[#F2EFE9] md:tracking-[0.18em]"
            style={{ fontSize: "clamp(1.75rem, 3.6vw, 4rem)" }}
          >
            {s07.title}
          </h2>
          <div className="my-5 h-px w-16 bg-[#F2EFE9]/35" />
          <p className="max-w-md font-serif text-lg italic leading-relaxed text-[#F2EFE9]/92 md:text-2xl">
            &ldquo;{s07.epigraph}&rdquo;
          </p>
        </div>
      </section>

      {/* ── SCENE 08: Giant Brand — screen blend over bass-reactive crimson core ── */}
      <ScreenPanFrame
        id={s08.id}
        label="Cena 08 — A Marca"
        src={s08.src}
        alt={s08.alt}
        widthClass="w-[84vw] max-w-[1200px]"
        imgFilter="contrast(1.15)"
        backdrop={
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 36%, rgba(185, 22, 22, 0.85) 0%, rgba(120, 10, 10, 0.34) 38%, rgba(0, 0, 0, 0) 70%)",
              opacity: "calc(0.45 + var(--bass-energy, 0) * 0.55)",
              transform: "scale(calc(0.95 + var(--bass-energy, 0) * 0.14))",
            }}
          />
        }
      />

      {/* ── SCENE 09: Berserker Armor — True Fury Crimson Multiply Serigraphy + Impact Shake ── */}
      <section
        data-scene={s09.id}
        aria-label="Cena 09 — Armadura Berserker"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden bg-black opacity-0"
      >
        {/* Audio-reactive crimson-fury radial core */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, #C41616 0%, #7A0B0B 48%, #050101 86%, #000000 100%)",
            opacity: "calc(0.76 + var(--bass-energy, 0) * 0.3)",
          }}
        />

        {/* IMPORTANT: mix-blend-multiply lives ON the outer animated container itself so NO transform/z-index breaks blending! */}
        <div
          data-media-inner
          className="pointer-events-none absolute inset-0 flex items-center justify-center mix-blend-multiply will-change-transform"
        >
          <div
            data-shake-box
            className="flex h-full w-full items-center justify-center will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s09.src}
              alt={s09.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="feather-x-wide h-[96vh] w-auto max-w-[92vw] object-contain select-none"
              style={{
                filter: "contrast(1.22) brightness(1.08)",
              }}
            />
          </div>
        </div>

        {/* Heavy outer black crush vignette so cape dissolves seamlessly into dark edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 38%, rgba(5,1,1,0.52) 74%, #000000 100%)",
          }}
        />

        {/* Legible dark bottom scrim for quote */}
        <div
          data-copy="scene-09"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center bg-gradient-to-t from-black/95 via-black/68 to-transparent px-6 pt-24 pb-10 text-center opacity-0"
        >
          <p className="max-w-xl font-serif text-xl italic tracking-[0.04em] text-[#F2EFE9] drop-shadow-[0_4px_20px_rgba(0,0,0,1)] md:text-3xl">
            &ldquo;{s09.epigraph}&rdquo;
          </p>
        </div>
      </section>
    </>
  );
}

function panDistance(el: HTMLElement): number {
  return Math.max(0, el.offsetHeight - window.innerHeight);
}

/**
 * GSAP master timeline choreography for Act III (0.600 -> 0.892).
 */
export function choreographActThree(
  tl: gsap.core.Timeline,
  root: HTMLElement
): void {
  const q = (sel: string) => root.querySelector<HTMLElement>(sel);

  // ── RUPTURE 2: Diagonal Blade Slash ("ATO III // A FÚRIA", 0.600 -> 0.638) ──
  const r2 = q('[data-scene="intertitle-fury"]');
  const r2Slash = q('[data-slash-line]');
  const r2Copy = q('[data-copy="intertitle-fury"]');
  if (r2 && r2Slash && r2Copy) {
    tl.set(r2, { opacity: 1 }, 0.599);
    tl.fromTo(
      r2Slash,
      { opacity: 0, scaleX: 0.05 },
      { opacity: 1, scaleX: 1, duration: 0.008, ease: "power4.out" },
      0.6
    );
    tl.to(r2Slash, { opacity: 0, duration: 0.014, ease: "power2.in" }, 0.609);
    tl.fromTo(
      r2Copy,
      { opacity: 0, scale: 1.06 },
      { opacity: 1, scale: 1.0, duration: 0.01, ease: "power3.out" },
      0.604
    );
    tl.to(r2Copy, { opacity: 0, duration: 0.006, ease: "power2.in" }, 0.632);
    tl.to(r2, { opacity: 0, duration: 0.004, ease: "none" }, 0.636);
  }

  // ── SCENE 07: Black Swordsman (0.638 -> 0.722) — Crimson Multiply Serigraphy ──
  const s7 = q('[data-scene="scene-07"]');
  const s7Media = q('[data-scene="scene-07"] [data-media-inner]');
  const s7Copy = q('[data-copy="scene-07"]');
  if (s7 && s7Media && s7Copy) {
    tl.set(s7, { opacity: 1 }, 0.638);
    tl.fromTo(
      s7,
      { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" },
      {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        duration: 0.016,
        ease: "power3.out",
      },
      0.638
    );
    tl.fromTo(
      s7Media,
      { y: 24, scale: 0.97 },
      { y: -10, scale: 1.02, duration: 0.084, ease: "none" },
      0.638
    );
    tl.fromTo(
      s7Copy,
      { opacity: 0, x: 24 },
      { opacity: 1, x: 0, duration: 0.02, ease: "power2.out" },
      0.652
    );
    tl.to(s7Copy, { opacity: 0, duration: 0.012, ease: "power2.in" }, 0.702);
    tl.to(s7, { opacity: 0, duration: 0.012, ease: "power2.inOut" }, 0.71);
  }

  // ── SCENE 08: Giant Brand (0.726 -> 0.810) — screen blend downward pan ──
  const s8 = q('[data-scene="scene-08"]');
  const s8Pan = q('[data-scene="scene-08"] [data-pan-inner]');
  if (s8 && s8Pan) {
    tl.fromTo(
      s8,
      { opacity: 0 },
      { opacity: 1, duration: 0.012, ease: "power2.out" },
      0.726
    );
    tl.fromTo(
      s8Pan,
      { y: 0 },
      { y: () => -panDistance(s8Pan), duration: 0.082, ease: "none" },
      0.726
    );
    tl.to(s8, { opacity: 0, duration: 0.01, ease: "power2.inOut" }, 0.8);
  }

  // ── SCENE 09: Berserker Armor (0.814 -> 0.892) — Impact + Micro Shake ──
  const s9 = q('[data-scene="scene-09"]');
  const s9Media = q('[data-scene="scene-09"] [data-media-inner]');
  const s9Shake = q('[data-shake-box]');
  const s9Copy = q('[data-copy="scene-09"]');
  if (s9 && s9Media && s9Copy) {
    tl.fromTo(
      s9,
      { opacity: 0 },
      { opacity: 1, duration: 0.01, ease: "power3.out" },
      0.814
    );
    tl.fromTo(
      s9Media,
      { scale: 1.14, y: 24 },
      { scale: 1.0, y: 0, duration: 0.02, ease: "power4.out" },
      0.814
    );
    if (s9Shake) {
      tl.to(
        s9Shake,
        {
          keyframes: [
            { x: -12, y: 8, duration: 0.0035 },
            { x: 11, y: -7, duration: 0.0035 },
            { x: -8, y: 5, duration: 0.0035 },
            { x: 6, y: -4, duration: 0.0035 },
            { x: -4, y: 2, duration: 0.0035 },
            { x: 2, y: -1, duration: 0.0035 },
            { x: 0, y: 0, duration: 0.0035 },
          ],
          ease: "none",
        },
        0.826
      );
    }
    tl.fromTo(
      s9Copy,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.016, ease: "power2.out" },
      0.834
    );
    tl.to(s9Copy, { opacity: 0, duration: 0.008, ease: "power2.in" }, 0.882);
    // ABRUPT HARD CUT into pure #FFFFFF Hill of Swords!
    tl.to(s9, { opacity: 0, duration: 0.003, ease: "none" }, 0.89);
  }
}
