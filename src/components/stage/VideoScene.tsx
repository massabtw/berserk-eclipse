"use client";

import React from "react";
import type { VideoSceneDefinition } from "@/lib/acts";

interface VideoSceneProps {
  scene: VideoSceneDefinition;
  initiallyVisible?: boolean;
  isEpilogue?: boolean;
  isEpilogueActive?: boolean;
  registerVideo: (id: string, el: HTMLVideoElement | null) => void;
}

/**
 * Fullscreen 100vw x 100vh 16:9 continuous live-wallpaper video layer.
 * - Dark scenes: smooth natural bottom gradient (no hard gray patch) + #EAE6DF italic serif.
 * - White silence (Scene 08): ZERO dark gradient, crisp #0A0A0A black ink text.
 */
export function VideoScene({
  scene,
  initiallyVisible = false,
  isEpilogue = false,
  isEpilogueActive = false,
  registerVideo,
}: VideoSceneProps) {
  const isLight = Boolean(scene.isLightPolarity);
  const needsHeavyScrim =
    scene.id === "scene-03" || scene.id === "scene-05";

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    e.currentTarget.playbackRate = scene.playbackRate;
  };

  const handleRestart = () => {
    window.dispatchEvent(new CustomEvent("berserk:restart"));
  };

  return (
    <section
      data-scene={scene.id}
      aria-label={scene.label}
      className={`fixed inset-0 overflow-hidden ${
        isLight ? "bg-white" : "bg-black"
      } ${initiallyVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}
    >
      <div
        data-media-inner
        className="relative h-full w-full will-change-transform"
      >
        <video
          ref={(el) => registerVideo(scene.id, el)}
          src={scene.src}
          muted
          loop
          playsInline
          preload={
            initiallyVisible || scene.id === "scene-02" ? "auto" : "metadata"
          }
          onLoadedMetadata={handleLoadedMetadata}
          className="h-full w-full object-cover select-none"
        />
      </div>

      {/* Unified bottom cinema subtitles */}
      {scene.subtitle && (
        <div
          data-copy={scene.id}
          className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-12 text-center ${
            initiallyVisible ? "opacity-100" : "opacity-0"
          } ${
            isLight
              ? "bg-gradient-to-t from-white/95 via-white/75 to-transparent pt-28"
              : needsHeavyScrim
                ? "h-[38vh] justify-end bg-gradient-to-t from-black/95 via-black/65 to-transparent"
                : "bg-gradient-to-t from-black/80 via-black/30 to-transparent pt-36"
          }`}
        >
          <p
            className={`max-w-2xl font-serif text-lg italic leading-relaxed tracking-[0.02em] md:text-2xl ${
              isLight
                ? "text-[#050505] opacity-100 font-medium drop-shadow-[0_1px_6px_rgba(255,255,255,0.85)]"
                : needsHeavyScrim
                  ? "text-[#EAE6DF] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                  : "text-[#EAE6DF] [text-shadow:0_2px_16px_rgba(0,0,0,0.92)]"
            }`}
          >
            {scene.subtitle}
          </p>

          {isEpilogue && (
            <button
              type="button"
              onClick={handleRestart}
              className={`group mt-7 inline-flex flex-col items-center gap-1.5 bg-transparent font-serif text-base italic tracking-[0.16em] text-[#EAE6DF]/78 transition-colors duration-500 hover:text-[#EAE6DF] focus:outline-none md:text-lg ${
                isEpilogueActive
                  ? "pointer-events-auto cursor-pointer"
                  : "pointer-events-none"
              }`}
            >
              <span>Recomeçar</span>
              <span
                aria-hidden="true"
                className="h-px w-0 bg-[#EAE6DF]/70 transition-all duration-500 group-hover:w-full"
              />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
