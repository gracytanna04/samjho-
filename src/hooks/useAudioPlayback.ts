"use client";

import { useEffect, useState } from "react";
import { subscribeAudio } from "@/lib/audioPlayer";

/** Tracks whether the shared audio player is really playing right now. */
export function useAudioPlayback() {
  const [state, setState] = useState<{ playing: boolean; analyser: AnalyserNode | null }>({
    playing: false,
    analyser: null,
  });
  useEffect(() => subscribeAudio(setState), []);
  return state;
}
