"use client";

import React, { useEffect, useRef } from "react";

const TILE_SIZE = 256;
const TILE_COUNT = 4;
const FPS_INTERVAL = 1000 / 16;

/**
 * Pure monochrome 35mm grain (z-[22], safely beneath z-30 intertitles)
 * plus Scene 03 outer-edge crimson vignette pulsing strictly with bass energy.
 */
export function FilmGrainOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tiles: HTMLCanvasElement[] = [];
    for (let t = 0; t < TILE_COUNT; t++) {
      const tile = document.createElement("canvas");
      tile.width = TILE_SIZE;
      tile.height = TILE_SIZE;
      const tCtx = tile.getContext("2d");
      if (!tCtx) continue;
      const img = tCtx.createImageData(TILE_SIZE, TILE_SIZE);
      const buf = img.data;
      for (let i = 0; i < buf.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        buf[i] = v;
        buf[i + 1] = v;
        buf[i + 2] = v;
        buf[i + 3] = 255;
      }
      tCtx.putImageData(img, 0, 0);
      tiles.push(tile);
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastDraw = 0;
    let frame = 0;

    const draw = (now: number) => {
      if (now - lastDraw >= FPS_INTERVAL && tiles.length > 0) {
        lastDraw = now;
        frame = (frame + 1) % tiles.length;
        const tile = tiles[frame];
        const pattern = ctx.createPattern(tile, "repeat");
        if (pattern) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save();
          const ox = -((Math.random() * TILE_SIZE) | 0);
          const oy = -((Math.random() * TILE_SIZE) | 0);
          ctx.translate(ox, oy);
          ctx.fillStyle = pattern;
          ctx.fillRect(
            -ox,
            -oy,
            canvas.width + TILE_SIZE,
            canvas.height + TILE_SIZE
          );
          ctx.restore();
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      {/* Scene 03 Eclipse outer-edge crimson vignette reacting to AnalyserNode bass */}
      <div
        aria-hidden="true"
        className="eclipse-outer-edge pointer-events-none fixed inset-0 z-[21]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(158,18,18,0) 56%, rgba(140,14,14,0.34) 82%, rgba(184,24,24,0.72) 100%)",
        }}
      />

      {/* Subtle 35mm monochrome grain */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[22] h-full w-full mix-blend-overlay"
        style={{ opacity: "var(--grain-opacity, 0.05)" }}
      />
    </>
  );
}
