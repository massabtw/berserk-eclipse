"use client";

import React from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { ACTS, SCENES } from "@/lib/acts";
import { AudioSeismograph } from "@/components/fx/AudioSeismograph";

interface MinimalHudProps {
  visible: boolean;
  actIndex: number;
  sceneNumber: string;
  isIntertitle: boolean;
  isLightPolarity: boolean;
  isMuted: boolean;
  isAutoPlaying: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onToggleMute: () => void;
  onToggleAutoPlay: () => void;
}

export function MinimalHud({
  visible,
  actIndex,
  sceneNumber,
  isIntertitle,
  isLightPolarity,
  isMuted,
  isAutoPlaying,
  progressBarRef,
  onToggleMute,
  onToggleAutoPlay,
}: MinimalHudProps) {
  const act = ACTS[actIndex] ?? ACTS[0];
  const primaryText = isLightPolarity ? "text-[#0A0A0A]" : "text-[#EAE6DF]";
  const secondaryText = isLightPolarity ? "text-[#4A4742]" : "text-[#7A7670]";
  const borderColor = isLightPolarity
    ? "border-[#0A0A0A]/25 hover:border-[#0A0A0A]"
    : "border-[#EAE6DF]/20 hover:border-[#9E1212]";
  const trackBg = isLightPolarity ? "bg-[#0A0A0A]/12" : "bg-[#EAE6DF]/12";
  const trackFill = isLightPolarity ? "bg-[#0A0A0A]" : "bg-[#9E1212]";

  return (
    <>
      {/* Top minimal chrome */}
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between px-6 py-5 transition-all duration-700 md:px-10 md:py-6 ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          isLightPolarity
            ? ""
            : "bg-gradient-to-b from-black/55 via-black/20 to-transparent drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)]"
        }`}
      >
        {/* Top-left: Act indicator + scene numeral */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 bg-[#9E1212]"
            />
            <span
              className={`font-mono text-[10px] tracking-[0.28em] uppercase transition-colors duration-700 ${primaryText}`}
            >
              {act.label}
            </span>
          </div>
          <span
            className={`pl-4 font-mono text-[9px] tracking-[0.26em] uppercase transition-all duration-500 ${secondaryText} ${
              isIntertitle ? "opacity-0" : "opacity-100"
            }`}
          >
            PAINEL {sceneNumber} / {String(SCENES.length).padStart(2, "0")}
          </span>
        </div>

        {/* Top-right: Track readout + Auto-Play + Mute */}
        <div className="pointer-events-auto flex items-center gap-3 md:gap-4" data-hud-controls>
          <div className="hidden flex-col items-end gap-0.5 sm:flex">
            <span
              className={`font-mono text-[10px] tracking-[0.2em] uppercase transition-colors duration-700 ${primaryText}`}
            >
              {act.trackTitle}
            </span>
            <span
              className={`font-mono text-[9px] tracking-[0.22em] uppercase transition-colors duration-700 ${secondaryText}`}
            >
              {act.composer}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleAutoPlay}
            aria-label={
              isAutoPlaying
                ? "Pausar piloto automático"
                : "Ativar piloto automático"
            }
            aria-pressed={isAutoPlaying}
            className={`flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-mono text-[9px] tracking-[0.24em] uppercase transition-all duration-500 ${primaryText} ${borderColor} ${
              isAutoPlaying ? "bg-[#9E1212]/15 border-[#9E1212]" : "bg-transparent"
            }`}
          >
            {isAutoPlaying ? (
              <Pause className="h-3 w-3" strokeWidth={1.6} />
            ) : (
              <Play className="h-3 w-3" strokeWidth={1.6} />
            )}
            <span>{isAutoPlaying ? "PAUSA" : "PLAY"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? "Ativar áudio" : "Silenciar áudio"}
            aria-pressed={isMuted}
            className={`flex h-7 w-7 cursor-pointer items-center justify-center border bg-transparent transition-all duration-500 ${primaryText} ${borderColor}`}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" strokeWidth={1.6} />
            ) : (
              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </header>

      {/* Bottom 1px audio-reactive seismograph */}
      <AudioSeismograph isLightPolarity={isLightPolarity} visible={visible} />

      {/* Bottom ultra-thin continuous scroll progress line */}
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
