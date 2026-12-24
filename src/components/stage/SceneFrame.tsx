"use client";

import React from "react";

interface WidescreenFrameProps {
  id: string;
  label: string;
  src: string;
  alt: string;
  objectPosition?: string;
  imgFilter?: string;
  vignette?: "default" | "eclipse" | "none";
  initiallyVisible?: boolean;
  priority?: boolean;
  children?: React.ReactNode;
}

/**
 * Full-bleed 100vw x 100vh cinema plate (01, 03, 04).
 */
export function WidescreenFrame({
  id,
  label,
  src,
  alt,
  objectPosition = "50% 50%",
  imgFilter,
  vignette = "default",
  initiallyVisible = false,
  priority = false,
  children,
}: WidescreenFrameProps) {
  return (
    <section
      data-scene={id}
      className={`fixed inset-0 flex items-center justify-center overflow-hidden bg-black ${
        initiallyVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      aria-label={label}
    >
      <div
        data-media-inner
        className="relative h-full w-full will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          draggable={false}
          className="h-full w-full object-cover select-none"
          style={{
            objectPosition,
            filter: imgFilter,
          }}
        />
      </div>

      {vignette === "eclipse" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 24%, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.48) 64%, rgba(0,0,0,0.96) 100%)",
          }}
        />
      )}

      {vignette === "default" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.42) 80%, rgba(0,0,0,0.88) 100%)",
          }}
        />
      )}

      {children}
    </section>
  );
}

interface ScreenPanFrameProps {
  id: string;
  label: string;
  src: string;
  alt: string;
  widthClass?: string;
  imgFilter?: string;
  backdrop?: React.ReactNode;
  priority?: boolean;
  children?: React.ReactNode;
}

/**
 * Pure-black screen-blended vertical pan (02, 08).
 * mix-blend-mode: screen dissolves black manga ink 100% into pure #000000.
 */
export function ScreenPanFrame({
  id,
  label,
  src,
  alt,
  widthClass = "w-[78vw] max-w-[1150px]",
  imgFilter = "contrast(1.18)",
  backdrop,
  priority = false,
  children,
}: ScreenPanFrameProps) {
  return (
    <section
      data-scene={id}
      className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden bg-black opacity-0"
      aria-label={label}
    >
      {backdrop}

      <div className="relative flex h-full w-full items-start justify-center overflow-hidden">
        <div
          data-pan-inner
          className={`feather-x-wide relative shrink-0 will-change-transform mix-blend-screen ${widthClass}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            className="block h-auto w-full max-w-none select-none"
            style={{ filter: imgFilter }}
          />
        </div>
      </div>

      {/* Soft top & bottom black fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black via-black/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black via-black/50 to-transparent"
      />

      {children}
    </section>
  );
}

interface WideEchoPanFrameProps {
  id: string;
  label: string;
  src: string;
  alt: string;
  widthClass?: string;
  children?: React.ReactNode;
}

/**
 * Monumental full-width vertical pan with blurred atmospheric echo behind (05, 06).
 * Eliminates the narrow floating-strip feel across wide monitors.
 */
export function WideEchoPanFrame({
  id,
  label,
  src,
  alt,
  widthClass = "w-[86vw] max-w-[1250px]",
  children,
}: WideEchoPanFrameProps) {
  return (
    <section
      data-scene={id}
      className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden bg-black opacity-0"
      aria-label={label}
    >
      {/* Full-bleed blurred dark atmospheric echo filling 100% of widescreen monitors */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full scale-110 object-cover opacity-25 blur-3xl select-none"
        />
        <div className="absolute inset-0 bg-black/55" />
      </div>

      {/* Monumental centered vertical pan with wide soft lateral dissolution */}
      <div className="relative z-10 flex h-full w-full items-start justify-center overflow-hidden">
        <div
          data-pan-inner
          className={`feather-x-soft relative shrink-0 will-change-transform ${widthClass}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="block h-auto w-full max-w-none select-none"
          />
        </div>
      </div>

      {/* Top & bottom deep dissolves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black via-black/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-black via-black/45 to-transparent"
      />

      {children}
    </section>
  );
}
