"use client";

// AudioCaptureService: records one utterance from the microphone.
// Recording only starts when the user presses the mic, and the browser shows
// its own recording indicator. Audio stays in memory and is never saved.

import { SpeechError } from "@/lib/speechErrors";
import { createSilenceDetector, rmsOf } from "./vad";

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
  /** Stop by itself ~0.7 s after the user stops talking (tap-to-stop still works). */
  endOfSpeech?: boolean;
  /**
   * Long recordings are cut into separate, complete audio files of this length,
   * so each stays under the speech API's ~30 s limit and can be sent while the
   * user keeps talking. Requires onSegment.
   */
  segmentMs?: number;
  onSegment?: (blob: Blob) => void;
};

export class AudioCaptureService {
  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private resolver: ((blob: Blob) => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private segmentTimer: ReturnType<typeof setInterval> | null = null;
  private vadTimer: ReturnType<typeof setInterval> | null = null;
  private mimeType: string | undefined;
  private segmentStops = new WeakSet<MediaRecorder>();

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
    this.mimeType = pickMimeType();
    this.recorder = this.newRecorder();
    this.recorder.start(); // before anything optional, so the first word is not lost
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

    this.options.onChange?.(true, analyser);
    this.timer = setTimeout(() => this.recorder?.state === "recording" && this.recorder.stop(), this.options.maxMs);

    const { segmentMs, onSegment } = this.options;
    if (segmentMs && onSegment) {
      this.segmentTimer = setInterval(() => this.cutSegment(), segmentMs);
    }
    if (this.options.endOfSpeech && this.context) {
      this.watchForEndOfSpeech();
    }
  }

  private newRecorder(): MediaRecorder {
    const mimeType = this.mimeType;
    const recorder = new MediaRecorder(this.stream!, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = []; // each recorder makes one complete audio file
    recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
      if (this.segmentStops.has(recorder)) {
        this.options.onSegment?.(blob); // a finished piece; recording continues
        return;
      }
      const resolve = this.resolver;
      this.resolver = null;
      this.cleanup();
      if (resolve) resolve(blob);
      else this.options.onAutoStop?.(blob);
    };
    return recorder;
  }

  /** Finishes the current audio file and keeps recording into a new one. */
  private cutSegment() {
    const old = this.recorder;
    if (!old || old.state !== "recording" || !this.stream) return;
    this.segmentStops.add(old);
    const next = this.newRecorder();
    this.recorder = next;
    next.start();
    old.stop();
  }

  /** Ends the recording ~0.7 s after the user stops talking. */
  private watchForEndOfSpeech() {
    const context = this.context!;
    const node = context.createAnalyser();
    node.fftSize = 2048; // ≈ 43 ms, so readings 50 ms apart miss almost nothing
    try {
      context.createMediaStreamSource(this.stream!).connect(node);
    } catch {
      return;
    }
    const detector = createSilenceDetector();
    const buf = new Float32Array(node.fftSize);
    this.vadTimer = setInterval(() => {
      node.getFloatTimeDomainData(buf);
      if (detector.update(rmsOf(buf), performance.now()) && this.recorder?.state === "recording") {
        this.recorder.stop(); // → onAutoStop with the audio
      }
    }, 50);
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
    if (this.segmentTimer) clearInterval(this.segmentTimer);
    this.segmentTimer = null;
    if (this.vadTimer) clearInterval(this.vadTimer);
    this.vadTimer = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.context?.close().catch(() => {});
    this.context = null;
    this.recorder = null;
    this.options.onChange?.(false, null);
  }
}
