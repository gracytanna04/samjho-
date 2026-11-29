import "server-only";

// Sarvam AI implementations of the speech provider interfaces.
// Docs checked 2026-11-29:
//   STT: POST https://api.sarvam.ai/speech-to-text  (multipart: file, model, language_code)
//   TTS: POST https://api.sarvam.ai/text-to-speech  (JSON: text, language_code, model, speaker)
//   Auth header: api-subscription-key
// We never log transcripts, text or audio: only error codes.

import type { LanguageCode } from "@/i18n/languages";
import type { SpeechInputProvider, SpeechOutputProvider, Transcript } from "@/providers/types";
import { SpeechError } from "@/lib/speechErrors";
import { SARVAM_LANGUAGE, type SarvamConfig } from "./config";

const STT_URL = "https://api.sarvam.ai/speech-to-text";
const TTS_URL = "https://api.sarvam.ai/text-to-speech";

/** Calls fetch with a timeout, turning failures into SpeechErrors. */
async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<Response> {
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

/** Maps a provider HTTP status to one of our error codes. */
export function errorFromStatus(status: number): SpeechError {
  if (status === 401 || status === 403) return new SpeechError("auth");
  if (status === 429) return new SpeechError("rate_limited");
  if (status === 400 || status === 413 || status === 422) return new SpeechError("bad_request");
  return new SpeechError("provider_error");
}

export class SarvamSpeechInput implements SpeechInputProvider {
  readonly name = "sarvam-saaras";
  readonly isDemo = false;

  constructor(private config: SarvamConfig, private fetchImpl: typeof fetch = fetch) {}

  supportsLanguage(language: LanguageCode): boolean {
    return language in SARVAM_LANGUAGE;
  }

  async transcribe(audio: Blob, language: LanguageCode): Promise<Transcript> {
    const form = new FormData();
    form.append("file", audio, "speech" + extensionFor(audio.type));
    form.append("model", this.config.sttModel);
    form.append("mode", "transcribe");
    form.append("language_code", SARVAM_LANGUAGE[language]);

    const res = await fetchWithTimeout(
      STT_URL,
      { method: "POST", headers: { "api-subscription-key": this.config.apiKey }, body: form },
      this.config.timeoutMs,
      this.fetchImpl,
    );
    if (!res.ok) throw errorFromStatus(res.status);

    const data = (await res.json().catch(() => null)) as { transcript?: unknown } | null;
    const text = typeof data?.transcript === "string" ? data.transcript.trim() : "";
    if (!text) throw new SpeechError("no_speech");
    return { text, language };
  }
}

export class SarvamSpeechOutput implements SpeechOutputProvider {
  readonly name = "sarvam-bulbul";
  readonly isDemo = false;

  constructor(private config: SarvamConfig, private fetchImpl: typeof fetch = fetch) {}

  supportsLanguage(language: LanguageCode): boolean {
    return Boolean(this.config.speakers[language]);
  }

  async speak(text: string, language: LanguageCode): Promise<Blob> {
    const speaker = this.config.speakers[language];
    if (!speaker) throw new SpeechError("bad_request");

    const res = await fetchWithTimeout(
      TTS_URL,
      {
        method: "POST",
        headers: {
          "api-subscription-key": this.config.apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          text,
          language_code: SARVAM_LANGUAGE[language],
          model: this.config.ttsModel,
          speaker,
          pace: 0.9, // slightly slower: easier for older listeners
          output_audio_codec: "mp3",
          enable_preprocessing: true,
        }),
      },
      this.config.timeoutMs,
      this.fetchImpl,
    );
    if (!res.ok) throw errorFromStatus(res.status);

    const data = (await res.json().catch(() => null)) as { audios?: unknown } | null;
    const first = Array.isArray(data?.audios) ? data.audios[0] : undefined;
    if (typeof first !== "string" || !first) throw new SpeechError("provider_error");
    return new Blob([Buffer.from(first, "base64")], { type: "audio/mpeg" });
  }
}

function extensionFor(mime: string): string {
  if (mime.includes("webm")) return ".webm";
  if (mime.includes("ogg")) return ".ogg";
  if (mime.includes("mp4") || mime.includes("m4a")) return ".m4a";
  if (mime.includes("mpeg")) return ".mp3";
  if (mime.includes("wav")) return ".wav";
  return ".webm";
}
