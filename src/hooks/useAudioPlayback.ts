"use client";

import { useEffect, useState } from "react";
import type { LevelSource } from "@/lib/audioLevels";
import { getPlaybackState, subscribeAudio, type PlaybackState } from "@/lib/audioPlayer";

/** Tracks what the shared audio player is REALLY doing right now. */
export function useAudioPlayback() {
  const [snap, setSnap] = useState<{ state: PlaybackState; playing: boolean; analyser: LevelSource | null }>(() => ({
    state: typeof window === "undefined" ? "idle" : getPlaybackState(),
    playing: false,
    analyser: null,
  }));
  useEffect(() => subscribeAudio(setSnap), []);
  return snap;
}
