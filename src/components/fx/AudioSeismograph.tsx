"use client";

import React, { useEffect, useRef } from "react";
import { audioEngine } from "@/lib/audioEngine";

interface AudioSeismographProps {
  isLightPolarity: boolean;
  visible: boolean;
}

export function AudioSeismograph({
  isLightPolarity,
  visible,
}: AudioSeismographProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const polarityRef = useRef(isLightPolarity);

  useEffect(() => {
    polarityRef.current = isLightPolarity;
  }, [isLightPolarity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let smoothBass = 0;
    let timeData = new Uint8Array(new ArrayBuffer(128));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(100, rect.width);
      height = Math.max(18, rect.height);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let phase = 0;

    const tick = () => {
      phase += 0.04;
      const analyser = audioEngine.getAnalyser();
      const rawBass = audioEngine.getBassEnergy();
      smoothBass = smoothBass * 0.8 + rawBass * 0.2;

      if (analyser) {
        if (timeData.length !== analyser.fftSize) {
          timeData = new Uint8Array(new ArrayBuffer(analyser.fftSize));
        }
        analyser.getByteTimeDomainData(timeData);
      }

      ctx.clearRect(0, 0, width, height);

      const midY = height / 2;
      const samples = 96;
      const maxAmp = (height * 0.42) * Math.min(1, smoothBass * 1.65 + 0.04);

      const isLight = polarityRef.current;
      if (isLight) {
        ctx.strokeStyle = `rgba(10, 10, 10, ${0.38 + smoothBass * 0.35})`;
      } else if (smoothBass > 0.42) {
        ctx.strokeStyle = `rgba(158, 18, 18, ${0.55 + smoothBass * 0.4})`;
      } else {
        ctx.strokeStyle = `rgba(234, 230, 223, ${0.34 + smoothBass * 0.36})`;
      }

      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const x = t * width;
        // Hanning window tapers edges cleanly to zero
        const win = 0.5 * (1 - Math.cos(Math.PI * 2 * t));

        let wave = 0;
        if (analyser && rawBass > 0.002) {
          const idx = Math.floor(t * (timeData.length - 1));
          const norm = (timeData[idx] - 128) / 128;
          wave = norm * maxAmp * 1.6 + Math.sin(t * 22 + phase) * smoothBass * 1.8;
        } else {
          // Subtle living baseline flatline breathing
          wave = Math.sin(t * 14 + phase) * 0.45;
        }

        const y = midY + wave * win;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.stroke();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-3 left-6 right-6 z-40 h-7 w-[calc(100%-3rem)] transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
