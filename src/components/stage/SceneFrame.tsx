"use client";

import React from "react";
import type { SceneDefinition } from "@/lib/acts";

interface SceneFrameProps {
  scene: SceneDefinition;
  /** Optional override slot rendered above or beside the artwork */
  children?: React.ReactNode;
  /** Optional atmospheric backdrop glow behind artwork (e.g., Scene 08 Brand) */
  backdropGlow?: React.ReactNode;
  /** Initial opacity class for frame 0 visibility (Scene 01 starts visible) */
  initiallyVisible?: boolean;
  /** Priority loading for opening scenes */
  priority?: boolean;
  /** Ref handle for the outer scene wrapper */
  className?: string;
}

/**
 * Pixel-respecting manga framing engine:
 * - widescreen: full-viewport object-cover with Ken Burns container & edge vignette
 * - vertical-pan: tall feathered manga column moving smoothly on Y axis
 * - monolith: crisp asymmetric gallery engraving plate (h-[82vh..86vh], object-contain)
 * - polarity-white: seamless mix-blend-multiply engraving over #F0EDE6 snow backdrop
 */
export function SceneFrame({
  scene,
  children,
  backdropGlow,
  initiallyVisible = false,
  priority = false,
  className = "",
}: SceneFrameProps) {
  const baseVisibility = initiallyVisible
    ? "opacity-100"
    : "opacity-0 pointer-events-none";

  if (scene.mode === "widescreen") {
    return (
      <section
        data-scene={scene.id}
        className={`fixed inset-0 flex items-center justify-center overflow-hidden ${baseVisibility} ${className}`}
        aria-label={`Cena ${scene.number}`}
      >
        <div
          data-media-inner
          className="relative h-full w-full will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={scene.src}
            alt={scene.alt}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            draggable={false}
            className="h-full w-full object-cover select-none"
            style={{
              objectPosition: scene.objectPosition || "50% 50%",
            }}
          />
        </div>

        {/* Deep subtle museum edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              scene.id === "scene-04"
                ? "radial-gradient(ellipse at 50% 35%, rgba(5,5,5,0.08) 0%, rgba(5,5,5,0.52) 68%, rgba(5,5,5,0.92) 100%)"
                : "radial-gradient(ellipse at 50% 50%, rgba(5,5,5,0) 38%, rgba(5,5,5,0.45) 78%, rgba(5,5,5,0.88) 100%)",
          }}
        />

        {children}
      </section>
    );
  }

  if (scene.mode === "vertical-pan") {
    return (
      <section
        data-scene={scene.id}
        className={`fixed inset-0 flex items-center justify-center overflow-hidden ${baseVisibility} ${className}`}
        aria-label={`Cena ${scene.number}`}
      >
        <div className="relative flex h-full w-full items-start justify-center overflow-hidden">
          {backdropGlow}
          <div
            data-pan-inner
            className="vertical-pan-mask relative w-[min(86vw,780px)] shrink-0 will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={scene.src}
              alt={scene.alt}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="block h-auto w-full max-w-none select-none"
            />
          </div>
        </div>

        {/* Soft top & bottom abyss fade so vertical artwork dissolves into #050505 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#050505] via-[#050505]/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-transparent"
        />

        {children}
      </section>
    );
  }

  if (scene.mode === "polarity-white") {
    return (
      <section
        data-scene={scene.id}
        className={`fixed inset-0 flex items-center justify-center overflow-hidden ${baseVisibility} ${className}`}
        aria-label={`Cena ${scene.number}`}
      >
        <div
          data-media-inner
          className="relative flex h-full w-full items-center justify-center px-6 will-change-transform"
        >
          {/* mix-blend-multiply fuses the white snow paper invisibly into #F0EDE6 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={scene.src}
            alt={scene.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-[82vh] w-auto max-w-[88vw] object-contain mix-blend-multiply select-none md:h-[88vh]"
          />
        </div>

        {children}
      </section>
    );
  }

  // Monolith editorial gallery mode
  const isRight = scene.align === "right";
  const isCenter = scene.align === "center";

  return (
    <section
      data-scene={scene.id}
      className={`fixed inset-0 flex items-center justify-center overflow-hidden px-6 md:px-14 lg:px-20 ${baseVisibility} ${className}`}
      aria-label={`Cena ${scene.number}`}
    >
      <div
        className={`relative grid h-full w-full max-w-[1440px] items-center gap-8 md:gap-14 ${
          isCenter
            ? "grid-cols-1 place-items-center"
            : "grid-cols-1 md:grid-cols-12"
        }`}
      >
        {/* Artwork plate */}
        <div
          data-media-inner
          className={`flex items-center justify-center will-change-transform ${
            isCenter
              ? "col-span-1"
              : isRight
                ? "order-1 md:order-2 md:col-span-6 md:justify-end"
                : "order-1 md:col-span-6 md:justify-start"
          }`}
        >
          <div
            data-plate-box
            className="relative border border-white/10 bg-[#050505] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={scene.src}
              alt={scene.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="block h-[54vh] w-auto max-w-[84vw] object-contain select-none md:h-[82vh] md:max-w-[44vw] lg:h-[86vh]"
            />
          </div>
        </div>

        {/* Negative space typography column */}
        {children}
      </div>
    </section>
  );
}
