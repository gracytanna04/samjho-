"use client";

// Draws bars from a REAL audio signal (microphone or playback).
// With no analyser it shows calm, still bars: no fake activity.

import { useEffect, useRef } from "react";
import type { LevelSource } from "@/lib/audioLevels";

const BARS = 24;

export function Waveform({
  analyser,
  tone = "light",
  className,
}: {
  analyser: LevelSource | null;
  tone?: "light" | "dark";
  className?: string;
}) {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const bars = barsRef.current;
    if (!analyser) {
      bars.forEach((bar) => bar && (bar.style.transform = "scaleY(0.12)"));
      return;
    }
    const data = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    const draw = () => {
      analyser.getByteFrequencyData(data);
      for (let i = 0; i < BARS; i++) {
        // Mirror the spectrum so the wave is symmetric around the centre.
        const idx = Math.abs(i - BARS / 2) % data.length;
        const v = data[Math.min(idx + 1, data.length - 1)] / 255;
        const bar = bars[i];
        if (bar) bar.style.transform = `scaleY(${Math.max(0.12, v)})`;
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [analyser]);

  return (
    <div className={`waveform waveform--${tone} ${className ?? ""}`} aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} ref={(el) => void (barsRef.current[i] = el)} className="waveform__bar" />
      ))}
    </div>
  );
}

/** Decorative, static sound-wave for the hero. Never animated. */
export function StaticWave({ className }: { className?: string }) {
  const heights = [8, 14, 22, 30, 18, 36, 26, 44, 30, 20, 38, 24, 14, 28, 18, 10];
  return (
    <svg className={className} viewBox="0 0 160 48" aria-hidden="true" focusable="false">
      {heights.map((h, i) => (
        <rect key={i} x={i * 10 + 2} y={(48 - h) / 2} width="4" height={h} rx="2" />
      ))}
    </svg>
  );
}
