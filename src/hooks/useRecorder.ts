"use client";

// React wrapper around AudioCaptureService.

import { feedbackTick } from "@/lib/feedback";
import { loadSettings } from "@/lib/settings";

import { useCallback, useEffect, useRef, useState } from "react";
import { AudioCaptureService } from "@/voice/capture";

const soundsOn = () => (typeof window === "undefined" ? false : loadSettings(window.localStorage).sounds);

const DEFAULT_MAX_MS = 30_000; // Sarvam's REST API is meant for clips under 30 s

type RecorderOptions = {
  maxMs?: number;
  onAutoStop?: (blob: Blob) => void;
  /** Stop automatically when the user stops talking. */
  endOfSpeech?: boolean;
  /** Cut long recordings into separate files of this length (see AudioCaptureService). */
  segmentMs?: number;
  onSegment?: (blob: Blob) => void;
};

export function useRecorder({ maxMs = DEFAULT_MAX_MS, onAutoStop, endOfSpeech, segmentMs, onSegment }: RecorderOptions = {}) {
  const [recording, setRecording] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const serviceRef = useRef<AudioCaptureService | null>(null);

  const optionsRef = useRef({ maxMs, onAutoStop, endOfSpeech, segmentMs, onSegment });
  useEffect(() => {
    optionsRef.current = { maxMs, onAutoStop, endOfSpeech, segmentMs, onSegment };
    serviceRef.current?.setOptions({ maxMs, onAutoStop, endOfSpeech, segmentMs, onSegment });
  }, [maxMs, onAutoStop, endOfSpeech, segmentMs, onSegment]);

  // Created on first use (in an event handler), never during render.
  const service = useCallback(() => {
    if (!serviceRef.current) {
      serviceRef.current = new AudioCaptureService({
        ...optionsRef.current,
        onChange: (rec, node) => {
          setRecording(rec);
          setAnalyser(node);
        },
      });
    }
    return serviceRef.current;
  }, []);

  useEffect(() => () => serviceRef.current?.cancel(), []);

  // A soft tone + haptic tick so the mic state is felt as well as seen (every mic in the app).
  const start = useCallback(async () => {
    const r = await service().start();
    feedbackTick("start", soundsOn());
    return r;
  }, [service]);
  const stop = useCallback(() => {
    feedbackTick("stop", soundsOn());
    return service().stop();
  }, [service]);
  const cancel = useCallback(() => serviceRef.current?.cancel(), []);

  return { recording, analyser, start, stop, cancel };
}
