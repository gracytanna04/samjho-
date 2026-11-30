// Turn Safari's recordings (mp4/aac) into a small 16 kHz mono WAV before upload. Sarvam reads WAV everywhere,
// so a browser's odd container can no longer break speech-to-text.
// Runs only in the browser, in memory. Nothing is stored.

const TARGET_RATE = 16000;

/** Encode mono float samples as 16-bit PCM WAV. */
export function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}

/** Mix channels down and resample linearly to the target rate. */
export function toMono16k(channels: Float32Array[], rate: number): Float32Array {
  const len = channels[0]?.length ?? 0;
  const mono = new Float32Array(len);
  for (const ch of channels) for (let i = 0; i < len; i++) mono[i] += ch[i] / channels.length;
  if (rate === TARGET_RATE) return mono;
  const outLen = Math.floor((len * TARGET_RATE) / rate);
  const out = new Float32Array(outLen);
  const step = rate / TARGET_RATE;
  for (let i = 0; i < outLen; i++) {
    const pos = i * step;
    const j = Math.floor(pos);
    const frac = pos - j;
    out[i] = mono[j] * (1 - frac) + (mono[j + 1] ?? mono[j]) * frac;
  }
  return out;
}

/** Best effort: returns a WAV, or the original blob if this browser can't decode it. */
export async function recordingToWav(blob: Blob): Promise<Blob> {
  // Chrome/Android record WebM/Ogg Opus, which Sarvam reads fine and which is ~10x smaller
  // than WAV (faster upload on mobile data). Only Safari's MP4/AAC gets converted.
  if (blob.type.startsWith("audio/wav") || /webm|ogg/.test(blob.type)) return blob;
  const w = typeof window === "undefined" ? undefined : (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext });
  const Ctx = w?.AudioContext ?? w?.webkitAudioContext;
  if (!Ctx) return blob;
  let ctx: AudioContext | null = null;
  try {
    const bytes = await blob.arrayBuffer();
    ctx = new Ctx();
    const audioCtx = ctx;
    // Callback form too: older Safari doesn't return a promise.
    const decoded = await new Promise<AudioBuffer>((resolve, reject) => {
      const p = audioCtx.decodeAudioData(bytes, resolve, reject) as Promise<AudioBuffer> | undefined;
      p?.then(resolve, reject);
    });
    const channels = Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i));
    return encodeWav(toMono16k(channels, decoded.sampleRate), TARGET_RATE);
  } catch {
    return blob;
  } finally {
    void ctx?.close().catch(() => {});
  }
}
