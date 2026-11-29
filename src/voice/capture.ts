"use client";

// AudioCaptureService: records one utterance from the microphone.
// Recording only starts when the user presses the mic, and the browser shows
// its own recording indicator. Audio stays in memory and is never saved.

import { SpeechError } from "@/lib/speechErrors";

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

export type CaptureOptions = {
  maxMs: number;
  /** Called with the audio if recording stops itself at maxMs. */
  onAutoStop?: (blob: Blob) => void;
  /** Called whenever recording starts or ends. */
  onChange?: (recording: boolean, analyser: AnalyserNode | null) => void;
};

export class AudioCaptureService {
  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private chunks: Blob[] = [];
  private resolver: ((blob: Blob) => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private options: CaptureOptions) {}

  setOptions(options: Partial<CaptureOptions>) {
    this.options = { ...this.options, ...options };
  }

  get recording(): boolean {
    return this.recorder?.state === "recording";
  }

  /** Asks for the microphone and starts recording. Throws SpeechError on failure. */
  async start(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      // Also happens on http:// pages that aren't localhost (mic needs https).
      throw new SpeechError("mic_unavailable");
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (err) {
      throw micError(err);
    }
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(this.stream, mimeType ? { mimeType } : undefined);
    this.chunks = [];
    recorder.ondataavailable = (e) => e.data.size > 0 && this.chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(this.chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
      this.chunks = [];
      const resolve = this.resolver;
      this.resolver = null;
      this.cleanup();
      if (resolve) resolve(blob);
      else this.options.onAutoStop?.(blob);
    };
    this.recorder = recorder;

    let analyser: AnalyserNode | null = null;
    try {
      this.context = new AudioContext();
      void this.context.resume();
      analyser = this.context.createAnalyser();
      analyser.fftSize = 64;
      this.context.createMediaStreamSource(this.stream).connect(analyser);
    } catch {
      analyser = null; // the level meter is optional
    }

    recorder.start();
    this.options.onChange?.(true, analyser);
    this.timer = setTimeout(() => recorder.state === "recording" && recorder.stop(), this.options.maxMs);
  }

  /** Stops recording and resolves with the recorded audio. */
  stop(): Promise<Blob> {
    const recorder = this.recorder;
    if (!recorder || recorder.state !== "recording") return Promise.resolve(new Blob([], { type: "audio/webm" }));
    return new Promise((resolve) => {
      this.resolver = resolve;
      recorder.stop();
    });
  }

  /** Stops and throws the recording away (RUKO / Stop). */
  cancel(): void {
    this.resolver = null;
    const recorder = this.recorder;
    if (recorder && recorder.state === "recording") {
      recorder.onstop = () => this.cleanup();
      recorder.stop();
    } else {
      this.cleanup();
    }
  }

  private cleanup() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.context?.close().catch(() => {});
    this.context = null;
    this.recorder = null;
    this.options.onChange?.(false, null);
  }
}
