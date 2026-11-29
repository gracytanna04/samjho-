"use client";

// One shared audio player for the whole app, so the Ruko/Stop button can
// always interrupt whatever is speaking.

type Listener = (state: { playing: boolean; analyser: AnalyserNode | null }) => void;

let audio: HTMLAudioElement | null = null;
let url: string | null = null;
let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
const listeners = new Set<Listener>();
let playing = false;
let pendingResolve: (() => void) | null = null;

function emit() {
  for (const l of listeners) l({ playing, analyser: playing ? analyser : null });
}

function release() {
  const resolve = pendingResolve;
  pendingResolve = null;
  resolve?.();
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
  }
  if (url) URL.revokeObjectURL(url);
  context?.close().catch(() => {});
  audio = null;
  url = null;
  context = null;
  analyser = null;
}

/** Plays audio. Resolves when playback finishes or is stopped. */
export function playAudio(blob: Blob): Promise<void> {
  stopAudio();
  url = URL.createObjectURL(blob);
  const el = new Audio(url);
  audio = el;

  // Connect to an analyser so the sound-wave follows the real audio.
  try {
    context = new AudioContext();
    void context.resume();
    analyser = context.createAnalyser();
    analyser.fftSize = 64;
    const source = context.createMediaElementSource(el);
    source.connect(analyser);
    analyser.connect(context.destination);
  } catch {
    analyser = null;
  }

  return new Promise((resolve, reject) => {
    pendingResolve = resolve;
    el.onended = () => {
      playing = false;
      release();
      emit();
      resolve();
    };
    el.onerror = () => {
      playing = false;
      release();
      emit();
      reject(new Error("playback_failed"));
    };
    el.onplaying = () => {
      playing = true;
      emit();
    };
    el.play().catch((err) => {
      playing = false;
      release();
      emit();
      reject(err);
    });
  });
}

/** Immediately stops any audio that is playing. */
export function stopAudio() {
  const wasPlaying = playing || audio !== null;
  playing = false;
  release();
  if (wasPlaying) emit();
}

export function subscribeAudio(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
