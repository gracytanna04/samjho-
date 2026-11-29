"use client";

// Records audio from the microphone with the browser's MediaRecorder.
// It also exposes a live AnalyserNode so the sound-wave reflects the REAL
// microphone level, never a fake animation.

import { useCallback, useEffect, useRef, useState } from "react";
import { SpeechError } from "@/lib/speechErrors";

const DEFAULT_MAX_MS = 30_000; // Sarvam's REST API is meant for clips under 30 s
const PREFERRED_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return PREFERRED_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
}

function micError(err: unknown): SpeechError {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return new SpeechError("mic_denied");
  return new SpeechError("mic_unavailable");
}

type RecorderOptions = {
  maxMs?: number;
  /** Called with the audio if recording stops itself at maxMs. */
  onAutoStop?: (blob: Blob) => void;
};

export function useRecorder({ maxMs = DEFAULT_MAX_MS, onAutoStop }: RecorderOptions = {}) {
  const onAutoStopRef = useRef(onAutoStop);
  useEffect(() => {
    onAutoStopRef.current = onAutoStop;
  }, [onAutoStop]);
  const [recording, setRecording] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopResolverRef = useRef<((blob: Blob) => void) | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    contextRef.current?.close().catch(() => {});
    contextRef.current = null;
    recorderRef.current = null;
    setAnalyser(null);
    setRecording(false);
  }, []);

  useEffect(() => cleanup, [cleanup]);

  /** Asks for the microphone and starts recording. Throws SpeechError on failure. */
  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      // Also happens on http:// pages that aren't localhost (mic needs https).
      throw new SpeechError("mic_unavailable");
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch (err) {
      throw micError(err);
    }
    streamRef.current = stream;

    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
      chunksRef.current = [];
      const resolve = stopResolverRef.current;
      stopResolverRef.current = null;
      if (resolve) resolve(blob);
      else onAutoStopRef.current?.(blob); // stopped itself at the time limit

      cleanup();
    };
    recorderRef.current = recorder;

    // Live level meter for the sound-wave.
    try {
      const ctx = new AudioContext();
      void ctx.resume(); // some browsers start it suspended
      const node = ctx.createAnalyser();
      node.fftSize = 64;
      ctx.createMediaStreamSource(stream).connect(node);
      contextRef.current = ctx;
      setAnalyser(node);
    } catch {
      // The meter is optional; recording still works without it.
    }

    recorder.start();
    setRecording(true);
    timerRef.current = setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, maxMs);
  }, [cleanup, maxMs]);

  /** Stops recording and resolves with the recorded audio. */
  const stop = useCallback((): Promise<Blob> => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") {
      return Promise.resolve(new Blob([], { type: "audio/webm" }));
    }
    return new Promise((resolve) => {
      stopResolverRef.current = resolve;
      recorder.stop();
    });
  }, []);

  /** Stops and throws the recording away (used by the Ruko/Stop button). */
  const cancel = useCallback(() => {
    stopResolverRef.current = null;
    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.onstop = () => cleanup();
      recorder.stop();
    } else {
      cleanup();
    }
  }, [cleanup]);

  return { recording, analyser, start, stop, cancel };
}
