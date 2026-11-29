"use client";

// Per-turn voice timings for the developer panel (?dev=1).
// Client memory only: numbers and labels, never audio or what was said.

import { subscribeAudio } from "@/lib/audioPlayer";

export type TurnTiming = {
  id: number;
  /** Mic stop → transcript received (ms). Undefined for typed turns. */
  sttMs?: number;
  /** Transcript (or typed text) → first audio playing (ms). */
  firstAudioMs?: number;
  /** Mic stop (or typed) → speech finished (ms). */
  totalMs?: number;
  /** Chunks served from the audio cache / generated live. */
  cachedChunks: number;
  liveChunks: number;
  source: "voice" | "typed";
};

type Pending = { timing: TurnTiming; micStopAt?: number; textAt?: number; startAt: number };

const MAX = 20;
let turns: TurnTiming[] = [];
let pending: Pending | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
let subscribed = false;

function emit() {
  turns = [...turns];
  listeners.forEach((l) => l());
}

function ensureAudioSubscription() {
  if (subscribed || typeof window === "undefined") return;
  subscribed = true;
  subscribeAudio(({ state }) => {
    if (!pending) return;
    if (state === "playing" && pending.timing.firstAudioMs === undefined && pending.textAt !== undefined) {
      pending.timing.firstAudioMs = Math.round(performance.now() - pending.textAt);
      emit();
    }
  });
}

function upsert(t: TurnTiming) {
  const i = turns.findIndex((x) => x.id === t.id);
  if (i >= 0) turns[i] = { ...t };
  else turns = [{ ...t }, ...turns].slice(0, MAX);
  emit();
}

/** The user finished speaking (mic stopped). */
export function markMicStop() {
  ensureAudioSubscription();
  const now = performance.now();
  pending = { timing: { id: nextId++, cachedChunks: 0, liveChunks: 0, source: "voice" }, micStopAt: now, startAt: now };
  upsert(pending.timing);
}

/** Text is ready (transcript arrived, or the user typed). */
export function markText(source: "voice" | "typed") {
  ensureAudioSubscription();
  const now = performance.now();
  if (!pending || source === "typed") {
    pending = { timing: { id: nextId++, cachedChunks: 0, liveChunks: 0, source }, startAt: now };
  }
  pending.textAt = now;
  if (pending.micStopAt !== undefined) pending.timing.sttMs = Math.round(now - pending.micStopAt);
  upsert(pending.timing);
}

/** One speech chunk was produced, from cache or live. */
export function markChunk(cached: boolean) {
  if (!pending) return;
  if (cached) pending.timing.cachedChunks++;
  else pending.timing.liveChunks++;
  upsert(pending.timing);
}

/** Speech finished (or there was nothing to speak). */
export function markDone() {
  if (!pending) return;
  pending.timing.totalMs = Math.round(performance.now() - pending.startAt);
  upsert(pending.timing);
  pending = null;
}

export function getTimings(): TurnTiming[] {
  return turns;
}

export function subscribeTimings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function clearTimings() {
  turns = [];
  emit();
}
