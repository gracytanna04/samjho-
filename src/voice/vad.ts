// End-of-speech detection (simple energy-based voice activity detection).
// Pure logic so it can be unit-tested: feed it loudness readings over time and
// it says when the speaker has finished (≈1.2 s of quiet after real speech).
// It never starts recording; it only ends a recording the user started.

export type VadOptions = {
  /** Quiet time after speech that counts as "finished" (ms). */
  silenceMs?: number;
  /** Speech needed before we may stop at all (ms), so a cough doesn't count. */
  minSpeechMs?: number;
  /** Time used to measure background noise at the start (ms). */
  calibrationMs?: number;
  /** Lowest loudness (RMS 0..1) that may count as speech. */
  minThreshold?: number;
};

const MAX_THRESHOLD = 0.08;

export type VadState = { speaking: boolean; speechMs: number; threshold: number };

export function createSilenceDetector(opts: VadOptions = {}) {
  // 0.7 s of quiet = you've finished: send right away so Samjho answers immediately.
  // (Was 2.5 s, then 1.5 s; both felt like Samjho didn't know.) Tapping the mic still stops at once.
  const silenceMs = opts.silenceMs ?? 700;
  const minSpeechMs = opts.minSpeechMs ?? 400;
  const calibrationMs = opts.calibrationMs ?? 300;
  const minThreshold = opts.minThreshold ?? 0.02;

  let start: number | null = null;
  let last: number | null = null;
  let noise: number[] = [];
  let threshold = minThreshold;
  let speechMs = 0;
  let quietSince: number | null = null;
  let done = false;

  return {
    /** Returns true once, when the speaker has finished. */
    update(rms: number, now: number): boolean {
      if (done) return false;
      if (start === null) start = now;
      const dt = last === null ? 0 : Math.min(now - last, 200);
      last = now;
      if (now - start < calibrationMs) {
        noise.push(rms);
        return false;
      }
      if (noise.length) {
        // Use the quietest readings (people often start talking straight away, and that
        // speech must not be mistaken for background noise), and cap the threshold so
        // normal speech always counts as speech, even in a noisy room.
        const sorted = [...noise].sort((a, b) => a - b);
        const quiet = sorted[Math.floor(sorted.length * 0.25)] ?? sorted[0];
        threshold = Math.min(MAX_THRESHOLD, Math.max(minThreshold, quiet * 2.5));
        noise = [];
      }
      if (rms >= threshold) {
        speechMs += dt;
        quietSince = null;
        return false;
      }
      if (speechMs < minSpeechMs) return false;
      quietSince ??= now;
      if (now - quietSince >= silenceMs) {
        done = true;
        return true;
      }
      return false;
    },
    state(): VadState {
      return { speaking: quietSince === null && speechMs > 0, speechMs, threshold };
    },
  };
}

/** Root-mean-square loudness of an analyser's time-domain samples (0..1). */
export function rmsOf(samples: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = (samples[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / Math.max(1, samples.length));
}
