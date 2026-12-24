"use client";

import { SpeechError } from "./speechErrors";
import { levelsFrom, type LevelSource } from "./audioLevels";

// AudioPlaybackController: one shared player for the whole app, so RUKO can
// always interrupt whatever is speaking.
//
// Supports a queue of audio chunks (generated one by one), buffering the next
// chunk while the current one plays, pause/resume, and immediate stop.
//
// The sound goes straight from the audio element to the speaker. It is never routed through
// Web Audio and never sped up here: on phones both can make a voice crackle, above all
// after the microphone was used. The speaking speed is set where the voice is made
// (src/voice/pace.ts), and the moving bars read a separate copy of the clip.
//
// Every clip plays through ONE audio element. Safari only lets a page make sound in answer to a tap, and the
// reply comes seconds after it. An element that a tap has started once may go on playing later; a new one may not.

export type PlaybackState = "idle" | "buffering" | "playing" | "paused";
type Snapshot = { state: PlaybackState; playing: boolean; analyser: LevelSource | null };
type Listener = (s: Snapshot) => void;

const listeners = new Set<Listener>();
let state: PlaybackState = "idle";
/** The one element, and whether a clip is loaded in it. */
let player: HTMLAudioElement | null = null;
let audio: HTMLAudioElement | null = null;
let url: string | null = null;
/** Loudness of the clip that is playing, for the moving bars. */
let levels: LevelSource | null = null;
/** Increases on every stop, so stale async work knows it was cancelled. */
let generation = 0;
let finishCurrent: (() => void) | null = null;

function snapshot(): Snapshot {
  return { state, playing: state === "playing", analyser: state === "playing" ? levels : null };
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
  levels = null;
}

const getPlayer = () => (player ??= new Audio());

/** One sample of silence, as a WAV file. */
const SILENCE = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
const TAPS = ["pointerdown", "touchend", "click", "keydown"] as const;

/** On the first tap anywhere, starts the element with silence, so that Safari lets it speak later. */
export function allowSoundAfterTap(target: Pick<Window, "addEventListener" | "removeEventListener">): void {
  const done = () => TAPS.forEach((t) => target.removeEventListener(t, onTap, { capture: true }));
  function onTap() {
    if (audio) return; // a clip is loaded: leave it alone
    const el = getPlayer();
    el.src = SILENCE;
    // Not every kind of tap counts for every browser, so listen until one has worked.
    el.play().then(done, () => {});
  }
  TAPS.forEach((t) => target.addEventListener(t, onTap, { capture: true }));
}
if (typeof window !== "undefined") allowSoundAfterTap(window);

/** Plays one blob. Resolves when it ends or is stopped; rejects on playback error. */
function playOne(blob: Blob, gen: number): Promise<void> {
  releaseElement();
  const clip = URL.createObjectURL(blob);
  url = clip;
  const el = getPlayer();
  el.src = clip;
  audio = el;
  levels = null;
  void levelsFrom(blob, () => el.currentTime).then((found) => {
    if (url !== clip) return;
    levels = found;
    if (state === "playing") setState("playing"); // the bars start moving
  });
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
      if (url === clip) finishCurrent = null;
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
