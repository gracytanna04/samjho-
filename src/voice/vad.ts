// End-of-speech detection (simple energy-based voice activity detection).
// Pure logic so it can be unit-tested: feed it loudness readings over time and
// it says when the speaker has finished (0.7 s of quiet after real speech, 1.2 s after a
// very short answer such as "હા"). It never starts recording; it only ends one the user started.
//
// The background level is measured all the time, not only at the start: a fan or TV that
// starts after the mic opens used to count as speech, so the mic listened for a whole minute.

export type VadOptions = {
  /** Quiet time after speech that counts as "finished" (ms). */
  silenceMs?: number;
  /** Speech that counts as a sentence (ms). Less than this is a short answer. */
  minSpeechMs?: number;
  /** The shortest answer we accept, like "yes" (ms). Anything less is a cough or a knock. */
  shortSpeechMs?: number;
  /** Quiet time after a short answer (ms): longer, in case it was only the first word. */
  shortSilenceMs?: number;
  /** Time used to measure background noise at the start (ms). */
  calibrationMs?: number;
  /** Lowest loudness (RMS 0..1) that may count as speech. */
  minThreshold?: number;
};

/** Normal speech is louder than this, so the threshold never goes above it. */
const MAX_THRESHOLD = 0.08;
/** The background level comes from the readings of this long (ms). */
const NOISE_WINDOW_MS = 2500;
/** Our own start beep is heard this early (ms), so a sound this early alone is not a short answer. */
const BEEP_MS = 400;

export type VadState = { speaking: boolean; speechMs: number; threshold: number };

function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
}

export function createSilenceDetector(opts: VadOptions = {}) {
  // (The quiet time was 2.5 s, then 1.5 s; both felt like Samjho didn't know.) Tapping the mic still stops at once.
  const silenceMs = opts.silenceMs ?? 700;
  const minSpeechMs = opts.minSpeechMs ?? 400;
  const shortSpeechMs = opts.shortSpeechMs ?? 100;
  const shortSilenceMs = opts.shortSilenceMs ?? 1200;
  const calibrationMs = opts.calibrationMs ?? 300;
  const minThreshold = opts.minThreshold ?? 0.012;

  const readings: { rms: number; at: number; dt: number }[] = [];
  let threshold = minThreshold;
  let speechMs = 0;
  let quietSince: number | null = null;
  let done = false;

  return {
    /** Returns true once, when the speaker has finished. */
    update(rms: number, now: number): boolean {
      if (done) return false;
      const last = readings.at(-1);
      readings.push({ rms, at: now, dt: last ? Math.min(now - last.at, 200) : 0 });
      if (now - readings[0].at < calibrationMs) return false;

      // The quietest readings are the background: even fast talkers leave small gaps.
      const noise = percentile(readings.filter((r) => now - r.at <= NOISE_WINDOW_MS).map((r) => r.rms), 0.15);
      threshold = Math.min(MAX_THRESHOLD, Math.max(minThreshold, noise * 2.5));
      // Counted again each time, so noise first taken for speech stops counting once we know better.
      const speech = readings.filter((r) => r.rms >= threshold);
      speechMs = speech.reduce((ms, r) => ms + r.dt, 0);

      // In a very loud place the background itself is over the highest threshold. Then "quiet" means
      // back down to the steady background, far below the voice.
      const backToNoise = rms <= noise * 1.4 && rms < percentile(speech.map((r) => r.rms), 0.95) * 0.5;
      if (rms >= threshold && !backToNoise) {
        quietSince = null;
        return false;
      }
      const afterBeep = speech.reduce((ms, r) => (r.at - readings[0].at >= BEEP_MS ? ms + r.dt : ms), 0);
      if (speechMs < minSpeechMs && afterBeep < shortSpeechMs) return false;
      quietSince ??= now;
      if (now - quietSince >= (speechMs < minSpeechMs ? shortSilenceMs : silenceMs)) {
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

/** Root-mean-square loudness of an analyser's time-domain samples (-1..1). */
export function rmsOf(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, samples.length));
}
