"use client";

import { SpeechError } from "./speechErrors";

// AudioPlaybackController: one shared player for the whole app, so RUKO can
// always interrupt whatever is speaking.
//
// Supports a queue of audio chunks (generated one by one), buffering the next
// chunk while the current one plays, pause/resume, and immediate stop.

export type PlaybackState = "idle" | "buffering" | "playing" | "paused";
type Snapshot = { state: PlaybackState; playing: boolean; analyser: AnalyserNode | null };
type Listener = (s: Snapshot) => void;

const listeners = new Set<Listener>();
let state: PlaybackState = "idle";
let audio: HTMLAudioElement | null = null;
let url: string | null = null;
let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
/** Increases on every stop, so stale async work knows it was cancelled. */
let generation = 0;
let finishCurrent: (() => void) | null = null;

function snapshot(): Snapshot {
  return { state, playing: state === "playing", analyser: state === "playing" ? analyser : null };
}
function setState(next: PlaybackState) {
  state = next;
  const s = snapshot();
  for (const l of listeners) l(s);
}

function releaseElement() {
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.onplaying = null;
    audio.pause();
  }
  if (url) URL.revokeObjectURL(url);
  audio = null;
  url = null;
}

function ensureContext() {
  if (!context) {
    try {
      context = new AudioContext();
      analyser = context.createAnalyser();
      analyser.fftSize = 64;
      analyser.connect(context.destination);
    } catch {
      context = null;
      analyser = null;
    }
  }
  void context?.resume();
}

/** Plays one blob. Resolves when it ends or is stopped; rejects on playback error. */
function playOne(blob: Blob, gen: number): Promise<void> {
  releaseElement();
  url = URL.createObjectURL(blob);
  const el = new Audio(url);
  el.playbackRate = playbackRate;
  // Keep the voice natural (no chipmunk / slow-motion pitch) when slowed down.
  (el as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
  audio = el;
  ensureContext();
  try {
    if (context && analyser) context.createMediaElementSource(el).connect(analyser);
  } catch {
    // The level meter is optional.
  }
  return new Promise((resolve, reject) => {
    finishCurrent = resolve;
    el.onplaying = () => gen === generation && setState("playing");
    el.onended = () => {
      finishCurrent = null;
      resolve();
    };
    el.onerror = () => {
      finishCurrent = null;
      reject(new SpeechError("playback_failed"));
    };
    el.play().catch((err) => {
      finishCurrent = null;
      // Autoplay blocked or unsupported audio: a clear playback error.
      reject(err instanceof DOMException && err.name === "AbortError" ? err : new SpeechError("playback_failed"));
    });
  });
}

/**
 * Plays chunks in order. Each producer creates one chunk's audio; the next
 * one is fetched while the current one plays. Resolves when everything has
 * played or playback was stopped.
 */
export async function playQueue(producers: (() => Promise<Blob>)[]): Promise<void> {
  stopAudio();
  const gen = generation;
  if (producers.length === 0) return;
  setState("buffering");
  let next: Promise<Blob> | null = producers[0]();
  try {
    for (let i = 0; i < producers.length; i++) {
      const blob = await next!;
      if (gen !== generation) return;
      next = i + 1 < producers.length ? producers[i + 1]() : null;
      next?.catch(() => {}); // handled when awaited
      await playOne(blob, gen);
      if (gen !== generation) return;
      if (next) setState("buffering");
    }
  } finally {
    if (gen === generation) {
      releaseElement();
      setState("idle");
    }
  }
}

/** Plays a single audio blob. */
export function playAudio(blob: Blob): Promise<void> {
  return playQueue([() => Promise.resolve(blob)]);
}

/** Immediately stops (interrupts) anything playing or buffering. */
export function stopAudio() {
  generation++;
  const done = finishCurrent;
  finishCurrent = null;
  releaseElement();
  done?.();
  if (state !== "idle") setState("idle");
}

export function pauseAudio() {
  if (audio && state === "playing") {
    audio.pause();
    setState("paused");
  }
}

export function resumeAudio() {
  if (audio && state === "paused") {
    void audio.play();
    setState("playing");
  }
}

export function getPlaybackState(): PlaybackState {
  return state;
}

export function subscribeAudio(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ---------- Speech speed (elder comfort setting) ----------
let playbackRate = 1.1;
/** Speech speed for everything Samjho says. Normal (1.1) is the default; "slow" is 0.95. */
export function setPlaybackRate(rate: number) {
  playbackRate = Math.min(1.25, Math.max(0.6, rate));
  if (audio) audio.playbackRate = playbackRate;
}
export function getPlaybackRate(): number {
  return playbackRate;
}
