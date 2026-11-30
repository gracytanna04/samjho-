import "server-only";

// Sarvam AI speech: the ONLY code that sends the API key anywhere.
// Docs checked 2026-11-29 (docs.sarvam.ai):
//   STT  POST {base}/speech-to-text   multipart: file, model, mode, language_code, keyterms
//        → { transcript, language_code, language_probability? }
//   TTS  POST {base}/text-to-speech   JSON: text (≤2,500), language_code, model, speaker, pace,
//        output_audio_codec, dict_id → { audios: [base64] }
//   Auth header: api-subscription-key
//
// Safety:
//   - Text is redacted (OTP / PIN / CVV / card / password-like) BEFORE every TTS call
//     and keyterms are fixed public words, never user text.
//   - Nothing here logs text, transcripts, audio or the key: only codes and timings.
//   - Audio is passed straight through; it is never written to disk.

import { SpeechError } from "@/lib/speechErrors";
import { redactSecrets } from "@/lib/redact";
import { splitForTts } from "@/lib/textChunks";
import { matrixEntry } from "@/config/languages";
import bankingTerms from "@/config/banking-terms.json";
import type { SarvamSettings } from "@/server/config";
import { voiceFor, type Voice } from "./config";
import { logEvent } from "@/server/monitor";

export const TTS_CHUNK_CHARS = 500; // well under Sarvam's 2,500; smaller pieces start playing sooner
export const STT_KEYTERMS: readonly string[] = bankingTerms.keyterms;

type Sleep = (ms: number) => Promise<void>;
const realSleep: Sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Maps a provider HTTP status to one of our error codes. */
export function errorFromStatus(status: number): SpeechError {
  if (status === 401 || status === 403) return new SpeechError("auth");
  if (status === 429) return new SpeechError("rate_limited");
  if (status === 400 || status === 404 || status === 413 || status === 422) return new SpeechError("bad_request");
  return new SpeechError("provider_error");
}

/** fetch with a timeout; failures become SpeechErrors (never raw provider text). */
async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number, fetchImpl: typeof fetch): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") throw new SpeechError("timeout");
    throw new SpeechError("network");
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Retry policy (one retry at most):
 *   429            → back off, retry once
 *   5xx / timeout / network → retry once
 *   401/403 / 4xx  → no retry (retrying cannot help)
 */
export async function withRetry<T>(fn: () => Promise<T>, sleep: Sleep = realSleep): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (!(err instanceof SpeechError)) throw err;
    if (err.code === "rate_limited") {
      await sleep(1000);
      return fn();
    }
    if (err.code === "provider_error" || err.code === "timeout" || err.code === "network") {
      await sleep(250);
      return fn();
    }
    throw err;
  }
}

// ---------------------------------------------------------------- STT

export type SttResult = {
  transcript: string;
  /** Language Sarvam heard (BCP-47), or null if it did not say. */
  languageCode: string | null;
  /** Only present when we asked Sarvam to detect the language. */
  languageProbability?: number;
  ms: number;
};

/** Provider-independent speech-to-text. STT_PROVIDER picks the implementation. */
export interface SttProvider {
  readonly name: string;
  /** `lang` is a Sarvam/BCP-47 code such as "gu-IN", or "unknown" to auto-detect. */
  transcribe(audio: Blob, lang: string): Promise<SttResult>;
}

export class SarvamSttProvider implements SttProvider {
  readonly name = "sarvam";
  constructor(private config: SarvamSettings, private fetchImpl: typeof fetch = fetch, private sleep: Sleep = realSleep) {}

  async transcribe(audio: Blob, lang: string): Promise<SttResult> {
    const started = Date.now();
    const once = async () => {
      const form = new FormData();
      form.append("file", new Blob([audio], { type: baseMime(audio.type) }), "speech" + extensionFor(audio.type));
      form.append("model", this.config.sttModel);
      form.append("mode", "transcribe");
      form.append("language_code", lang);
      if (this.config.keyterms && this.config.sttModel === "saaras:v4") form.append("keyterms", JSON.stringify(STT_KEYTERMS));
      const res = await fetchWithTimeout(
        `${this.config.apiBase}/speech-to-text`,
        { method: "POST", headers: { "api-subscription-key": this.config.apiKey }, body: form },
        this.config.timeoutMs,
        this.fetchImpl,
      );
      if (!res.ok) throw await providerFailure(res, "stt", audio.type, audio.size);
      return (await res.json().catch(() => null)) as { transcript?: unknown; language_code?: unknown; language_probability?: unknown } | null;
    };
    const data = await withRetry(once, this.sleep);
    const transcript = typeof data?.transcript === "string" ? data.transcript.trim() : "";
    if (!transcript) throw new SpeechError("no_speech");
    return {
      transcript,
      languageCode: typeof data?.language_code === "string" ? data.language_code : null,
      ...(typeof data?.language_probability === "number" ? { languageProbability: data.language_probability } : {}),
      ms: Date.now() - started,
    };
  }
}

/** Picks the STT implementation named by STT_PROVIDER (only "sarvam" today; see docs/STT_PROVIDERS.md). */
export function createSttProvider(name: "sarvam", config: SarvamSettings, fetchImpl: typeof fetch = fetch): SttProvider {
  switch (name) {
    case "sarvam":
      return new SarvamSttProvider(config, fetchImpl);
  }
}

// ---------------------------------------------------------------- TTS

export type TtsResult = { audio: Uint8Array; mime: "audio/mpeg"; voice: Voice; chunks: number; redacted: boolean; ms: number; chars: number };

export class SarvamTtsProvider {
  readonly name = "sarvam";
  constructor(private config: SarvamSettings, private fetchImpl: typeof fetch = fetch, private sleep: Sleep = realSleep) {}

  /** `langId` is a matrix id such as "gu" or "ml". Text is redacted here, before anything is sent. */
  async synthesize(text: string, langId: string, opts: { speaker?: string } = {}): Promise<TtsResult> {
    const started = Date.now();
    const entry = matrixEntry(langId);
    const base = voiceFor(this.config, langId);
    if (!entry?.ttsCode || !base) throw new SpeechError("bad_request");
    const voice: Voice = opts.speaker ? { model: base.model, speaker: opts.speaker } : base;

    const safe = redactSecrets(text);
    const pieces = splitForTts(safe.text, TTS_CHUNK_CHARS);
    if (pieces.length === 0) throw new SpeechError("bad_request");

    const one = (piece: string, v: Voice = voice) =>
      withRetry(async () => {
        const res = await fetchWithTimeout(
          `${this.config.apiBase}/text-to-speech`,
          {
            method: "POST",
            headers: { "api-subscription-key": this.config.apiKey, "content-type": "application/json" },
            body: JSON.stringify({
              text: piece,
              language_code: entry.ttsCode,
              model: v.model,
              speaker: v.speaker,
              pace: 1.1, // a little brisker than default; listeners can still slow it in Comfort settings
              output_audio_codec: "mp3",
              enable_preprocessing: true,
              ...(this.config.dictId ? { dict_id: this.config.dictId } : {}),
            }),
          },
          this.config.timeoutMs,
          this.fetchImpl,
        );
        if (!res.ok) throw await providerFailure(res, "tts");
        const data = (await res.json().catch(() => null)) as { audios?: unknown } | null;
        const first = Array.isArray(data?.audios) ? data.audios[0] : undefined;
        if (typeof first !== "string" || !first) throw new SpeechError("provider_error");
        return Buffer.from(first, "base64");
      }, this.sleep);

    // Pieces are requested in parallel, then joined in order (MP3 frames concatenate cleanly).
    // If Sarvam refuses the newer voice (400), try once more with the stable bulbul:v3 voice.
    const v3Speaker = entry.defaultSpeaker["bulbul:v3"];
    const safeVoice: Voice | null = voice.model !== "bulbul:v3" && v3Speaker ? { model: "bulbul:v3", speaker: v3Speaker } : null;
    const withFallback = (piece: string) =>
      one(piece).catch((err) => {
        if (safeVoice && err instanceof SpeechError && err.code === "bad_request") return one(piece, safeVoice);
        throw err;
      });
    const buffers = await Promise.all(pieces.map((p) => withFallback(p)));
    return {
      audio: new Uint8Array(Buffer.concat(buffers)),
      mime: "audio/mpeg",
      voice,
      chunks: pieces.length,
      redacted: safe.redacted,
      chars: pieces.reduce((n, p) => n + p.length, 0),
      ms: Date.now() - started,
    };
  }
}

/** "audio/mp4;codecs=mp4a.40.2" -> "audio/mp4". Some APIs reject codec parameters. */
export function baseMime(mime: string): string {
  const base = mime.split(";")[0].trim().toLowerCase();
  return base === "video/webm" ? "audio/webm" : base || "audio/webm";
}

/**
 * Log WHY Sarvam refused (status, its error code, a short message with quotes
 * and digits stripped) so failures can be read in the host logs. Never logs
 * audio, text, transcripts or the key.
 */
async function providerFailure(res: Response, kind: "stt" | "tts", mime?: string, bytes?: number): Promise<SpeechError> {
  const body = (await res.json().catch(() => null)) as { error?: { code?: unknown; message?: unknown } | unknown; detail?: unknown } | null;
  const err = body && typeof body.error === "object" && body.error ? (body.error as { code?: unknown; message?: unknown }) : null;
  const raw = typeof err?.message === "string" ? err.message : typeof body?.detail === "string" ? body.detail : "";
  const why = raw.replace(/["'`][^"'`]*["'`]/g, " ").replace(/\d+/g, "N").replace(/[^a-z_.:/-]+/gi, "_").slice(0, 80);
  logEvent("warn", `${kind}.provider_refused`, {
    status: res.status,
    code: typeof err?.code === "string" ? err.code.slice(0, 60) : "",
    why,
    ...(mime !== undefined ? { mime: baseMime(mime), bytes: bytes ?? 0 } : {}),
  });
  return errorFromStatus(res.status);
}

function extensionFor(mime: string): string {
  if (mime.includes("webm")) return ".webm";
  if (mime.includes("ogg")) return ".ogg";
  if (mime.includes("mp4") || mime.includes("m4a")) return ".m4a";
  if (mime.includes("mpeg")) return ".mp3";
  if (mime.includes("wav")) return ".wav";
  return ".webm";
}
