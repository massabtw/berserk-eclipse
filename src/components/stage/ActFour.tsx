"use client";

import React from "react";
import gsap from "gsap";
import { SCENES } from "@/lib/acts";

const getScene = (id: string) => {
  const s = SCENES.find((item) => item.id === id);
  if (!s) throw new Error(`Missing scene definition: ${id}`);
  return s;
};

interface ActFourProps {
  isEpilogueActive: boolean;
}

/**
 * Act IV v2 visual layers:
 * - 10 Hill of Swords: Abrupt cut to PURE #FFFFFF + mix-blend-multiply (ZERO rectangular border!)
 * - 11 Moon Epilogue: 21:9 cinema letterbox window showing Guts + crescent moon cleanly,
 *   with epigraph and restart button resting below in pure #000000 space.
 */
export function ActFour({ isEpilogueActive }: ActFourProps) {
  const s10 = getScene("scene-10");
  const s11 = getScene("scene-11");

  const handleRestartClick = () => {
    window.dispatchEvent(new CustomEvent("berserk:restart"));
  };

  return (
    <>
      {/* ── SCENE 10: Hill of Swords — Seamless Pure #FFFFFF Polarity Flip ── */}
      <section
        data-scene={s10.id}
        aria-label="Cena 10 — A Colina das Espadas"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden bg-white opacity-0"
      >
        <div
          data-media-inner
          className="relative flex h-full w-full items-center justify-center will-change-transform"
        >
          {/* mix-blend-multiply + brightness(1.08) melts snow into pure #FFFFFF invisibly */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s10.src}
            alt={s10.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="feather-snow-edges h-[92vh] w-auto max-w-[92vw] object-contain mix-blend-multiply select-none"
            style={{
              filter: "brightness(1.08) contrast(1.14)",
            }}
          />
        </div>

        {/* Pure white bottom fade for deep ink-black typography */}
        <div
          data-copy="scene-10"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-white via-white/85 to-transparent px-6 pt-16 pb-9 text-center opacity-0"
        >
          <span className="mb-2.5 font-mono text-[10px] tracking-[0.42em] text-[#4A4742] uppercase">
            {s10.kicker}
          </span>
          <h2 className="font-display text-3xl font-normal tracking-[0.3em] text-[#0A0A0A] pl-[0.3em] md:text-5xl">
            {s10.title}
          </h2>
        </div>
      </section>

      {/* ── SCENE 11: Moon Epilogue — 21:9 Cinema Letterbox Window ── */}
      <section
        data-scene={s11.id}
        aria-label="Cena 11 — Epílogo sob a Lua"
        className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-black px-6 opacity-0"
      >
        {/* 21:9 Panoramic Cinema Frame */}
        <div
          data-letterbox="scene-11"
          className="relative w-[86vw] max-w-[1260px] aspect-[21/9] overflow-hidden bg-black"
        >
          {/* Subtle blurred nocturnal echo filling the wide cinema flanks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s11.src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full scale-110 object-cover object-[50%_51%] opacity-15 blur-2xl select-none"
            />
          </div>

          {/* Crisp centered unrotated artwork framed so BOTH Guts AND the crescent moon appear cleanly */}
          <div
            data-media-inner
            className="relative z-10 flex h-full w-full items-center justify-center will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s11.src}
              alt={s11.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="feather-all-edges h-full w-[68%] object-cover object-[50%_51%] select-none sm:w-[60%] md:w-[56%]"
            />
          </div>

          {/* Soft 4-edge black dissolves into pure #000000 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                "linear-gradient(90deg, #000 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, #000 100%), linear-gradient(to bottom, #000 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 84%, #000 100%)",
            }}
          />
        </div>

        {/* Epilogue quote & minimalist restart button below the 21:9 cinema window */}
        <div
          data-copy="scene-11"
          className="mt-9 flex flex-col items-center text-center opacity-0 md:mt-11"
        >
          <p className="max-w-xl font-serif text-xl italic tracking-[0.04em] text-[#EAE6DF]/95 md:text-3xl">
            {s11.epigraph}
          </p>

          <button
            type="button"
            onClick={handleRestartClick}
            className={`group relative mt-8 border border-[#EAE6DF]/25 bg-transparent px-8 py-3 font-mono text-[10px] tracking-[0.32em] text-[#EAE6DF] uppercase transition-all duration-500 hover:border-[#C81919] hover:bg-[#C81919]/12 focus:outline-none focus-visible:border-[#C81919] ${
              isEpilogueActive
                ? "pointer-events-auto cursor-pointer"
                : "pointer-events-none"
            }`}
          >
            <span className="relative z-10">REINICIAR CRÔNICA</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#C81919] transition-transform duration-500 group-hover:scale-x-100"
            />
          </button>

          <p className="mt-6 font-mono text-[9px] tracking-[0.26em] text-[#7A7670]/70 uppercase">
            EM MEMÓRIA DE KENTARO MIURA · 1966–2021
          </p>
        </div>
      </section>
    </>
  );
}

/**
 * GSAP master timeline choreography for Act IV (0.894 -> 1.000).
 */
export function choreographActFour(
  tl: gsap.core.Timeline,
  root: HTMLElement
): void {
  const q = (sel: string) => root.querySelector<HTMLElement>(sel);

  // ── SCENE 10: Hill of Swords (0.894 -> 0.946) — Pure #FFFFFF shock ──
  const s10 = q('[data-scene="scene-10"]');
  const s10Media = q('[data-scene="scene-10"] [data-media-inner]');
  const s10Copy = q('[data-copy="scene-10"]');
  if (s10 && s10Media && s10Copy) {
    tl.fromTo(
      s10,
      { opacity: 0 },
      { opacity: 1, duration: 0.008, ease: "power2.out" },
      0.894
    );
    tl.fromTo(
      s10Media,
      { scale: 0.98 },
      { scale: 1.05, duration: 0.056, ease: "none" },
      0.894
    );
    tl.fromTo(
      s10Copy,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.012, ease: "power2.out" },
      0.902
    );
    tl.to(s10Copy, { opacity: 0, duration: 0.01, ease: "power2.in" }, 0.938);
    // Slow poetic dissolve back into night
    tl.to(s10, { opacity: 0, duration: 0.016, ease: "power2.inOut" }, 0.942);
  }

  // ── SCENE 11: Moon Epilogue (0.950 -> 1.000) — 21:9 Cinema Letterbox ──
  const s11 = q('[data-scene="scene-11"]');
  const s11Media = q('[data-scene="scene-11"] [data-media-inner]');
  const s11Copy = q('[data-copy="scene-11"]');
  if (s11 && s11Media && s11Copy) {
    tl.fromTo(
      s11,
      { opacity: 0 },
      { opacity: 1, duration: 0.018, ease: "power2.out" },
      0.952
    );
    tl.fromTo(
      s11Media,
      { scale: 1.06 },
      { scale: 1.0, duration: 0.046, ease: "power1.out" },
      0.952
    );
    tl.fromTo(
      s11Copy,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.02, ease: "power2.out" },
      0.966
    );
  }
}
