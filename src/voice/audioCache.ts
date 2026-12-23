"use client";

// Audio cache for FIXED lines only (see fixedLines.ts).
// 1. Pre-generated files in /public/audio (made by scripts/pregenerate-audio.mjs)
// 2. The browser's Cache Storage, filled the first time a fixed line is spoken
// The key includes the voice (model + speaker) and the speaking speed, so changing
// either never plays old audio.

import type { Pace } from "./pace";

// fixedLines pulls in every lesson pack: load it only when audio is actually cached or played,
// never on Home's first load (Part A1 speed).
const fixedLines = () => import("./fixedLines");

const CACHE_NAME = "samjho-tts-v2";
type Manifest = { voices: Record<string, string>; files: Record<string, string> };

let voicesPromise: Promise<Record<string, string>> | null = null;
let manifestPromise: Promise<Manifest | null> | null = null;

function voices(): Promise<Record<string, string>> {
  voicesPromise ??= fetch("/api/speech/status", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { voices?: Record<string, string> }) => d.voices ?? {})
    .catch(() => ({}));
  return voicesPromise;
}

function manifest(): Promise<Manifest | null> {
  manifestPromise ??= fetch("/audio/manifest.json")
    .then((r) => (r.ok ? (r.json() as Promise<Manifest>) : null))
    .catch(() => null);
  return manifestPromise;
}

async function keyFor(lang: string, chunk: string, pace: Pace): Promise<string | null> {
  const { audioKey, isFixedChunk } = await fixedLines();
  if (!isFixedChunk(lang, chunk)) return null;
  const voice = (await voices())[lang];
  return voice ? audioKey(voice, lang, chunk, pace) : null;
}

/** Returns cached audio for a fixed line, or null. */
export async function getCachedAudio(lang: string, chunk: string, pace: Pace): Promise<Blob | null> {
  const key = await keyFor(lang, chunk, pace);
  if (!key) return null;
  const m = await manifest();
  const voice = (await voices())[lang];
  if (m && m.voices[lang] === voice && m.files[key]) {
    const res = await fetch(`/audio/${m.files[key]}`).catch(() => null);
    if (res?.ok) return res.blob();
  }
  if (typeof caches === "undefined") return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const res = await cache.match(`/__tts/${lang}/${key}`);
    return res ? res.blob() : null;
  } catch {
    return null;
  }
}

/** Stores audio for a fixed line. Other text is ignored. */
export async function putCachedAudio(lang: string, chunk: string, audio: Blob, pace: Pace): Promise<void> {
  const key = await keyFor(lang, chunk, pace);
  if (!key || typeof caches === "undefined") return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(`/__tts/${lang}/${key}`, new Response(audio, { headers: { "content-type": audio.type || "audio/mpeg" } }));
  } catch {
    /* storage full or blocked: just play without caching */
  }
}

export async function clearAudioCache(): Promise<void> {
  if (typeof caches !== "undefined") await caches.delete(CACHE_NAME).catch(() => false);
}
