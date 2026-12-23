"use client";

// The moving bars while Samjho speaks. They read a decoded copy of the clip at the moment that is
// playing, so they show the real voice without touching the sound on its way to the speaker.

/** The two parts of an AnalyserNode the bars need. The microphone gives a real AnalyserNode. */
export type LevelSource = Pick<AnalyserNode, "frequencyBinCount" | "getByteFrequencyData">;

const BINS = 32;
/** Each bar shows this much sound, so together they show about a third of a second. */
const BAR_SECONDS = 0.012;
const DECODE_RATE = 8_000; // enough to see loudness, and light on a small phone

/** Loudness (0–255) of short slices of `samples` that end at `at` seconds. */
export function loudness(samples: Float32Array, rate: number, at: number, out: Uint8Array): void {
  const size = Math.max(1, Math.round(BAR_SECONDS * rate));
  for (let i = 0; i < out.length; i++) {
    const end = Math.round(at * rate) - i * size;
    let sum = 0;
    for (let j = Math.max(0, end - size); j < Math.min(end, samples.length); j++) sum += samples[j] * samples[j];
    out[i] = Math.min(255, Math.round(Math.sqrt(sum / size) * 900));
  }
}

/** Null when this browser cannot decode the clip: the bars then stay still. */
export async function levelsFrom(blob: Blob, position: () => number): Promise<LevelSource | null> {
  if (typeof OfflineAudioContext === "undefined") return null;
  try {
    const decoder = new OfflineAudioContext(1, 1, DECODE_RATE); // never opens the phone's sound output
    const clip = await decoder.decodeAudioData(await blob.arrayBuffer());
    const samples = clip.getChannelData(0);
    return { frequencyBinCount: BINS, getByteFrequencyData: (out) => loudness(samples, clip.sampleRate, position(), out) };
  } catch {
    return null;
  }
}
