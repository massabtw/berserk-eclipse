"use client";

import React, { useEffect, useRef } from "react";

const TILE_SIZE = 256;
const TILE_COUNT = 4;
const FPS_INTERVAL = 1000 / 16;

/**
 * Pure, understated 35mm monochrome grain — no artificial neon overlays.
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full mix-blend-overlay"
      style={{ opacity: "var(--grain-opacity, 0.055)" }}
    />
  );
}
