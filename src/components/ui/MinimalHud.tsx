"use client";

import React from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

interface MinimalHudProps {
  visible: boolean;
  isLightPolarity: boolean;
  isMuted: boolean;
  isAutoPlaying: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onToggleMute: () => void;
  onToggleAutoPlay: () => void;
}

/**
 * Nearly invisible cinema HUD:
 * - Top-right only: two borderless, backgroundless icon controls (auto-scroll & sound).
 * - Footer only: single 1px continuous progress thread.
 */
export function MinimalHud({
  visible,
  isLightPolarity,
  isMuted,
  isAutoPlaying,
  progressBarRef,
  onToggleMute,
  onToggleAutoPlay,
}: MinimalHudProps) {
  const iconTone = isLightPolarity
    ? "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"
    : "text-white/35 hover:text-white/90";
  const trackBg = isLightPolarity ? "bg-[#0A0A0A]/15" : "bg-white/15";
  const trackFill = isLightPolarity ? "bg-[#0A0A0A]/55" : "bg-white/45";

  return (
    <>
      <div
        data-hud-controls
        className={`fixed top-5 right-6 z-40 flex items-center gap-4 transition-opacity duration-700 md:top-6 md:right-8 ${
          visible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={onToggleAutoPlay}
          aria-label={isAutoPlaying ? "Pausar" : "Auto-scroll"}
          aria-pressed={isAutoPlaying}
          className={`cursor-pointer bg-transparent p-1.5 transition-colors duration-500 focus:outline-none ${iconTone}`}
        >
          {isAutoPlaying ? (
            <Pause className="h-4 w-4" strokeWidth={1.25} />
          ) : (
            <Play className="h-4 w-4" strokeWidth={1.25} />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? "Ativar som" : "Silenciar"}
          aria-pressed={isMuted}
          className={`cursor-pointer bg-transparent p-1.5 transition-colors duration-500 focus:outline-none ${iconTone}`}
        >
          {isMuted ? (
            <VolumeX className="h-[18px] w-[18px]" strokeWidth={1.25} />
          ) : (
            <Volume2 className="h-[18px] w-[18px]" strokeWidth={1.25} />
          )}
        </button>
      </div>

      {/* Single 1px continuous progress thread */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 h-px transition-colors duration-700 ${trackBg}`}
      >
        <div
          ref={progressBarRef}
          className={`h-full w-full origin-left transition-colors duration-700 ${trackFill}`}
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </>
  );
}
