import "server-only";

// Speech-to-text with Whisper on Groq (STT_PROVIDER=groq).
// Docs checked 2026-12-22 (console.groq.com/docs/speech-to-text):
//   POST {base}/audio/transcriptions  multipart: file, model, language (ISO-639-1), temperature, response_format
//
// Whisper can invent words when it hears only noise, or repeat itself. Both are caught here.
// If Groq fails, is over its limit or gives an unusable result, Sarvam transcribes instead,
// so a used-up free plan never leaves someone without a working mic.

import { SpeechError } from "@/lib/speechErrors";
import type { ServerConfig } from "@/server/config";
import { logEvent } from "@/server/monitor";
import { baseMime, errorFromStatus, extensionFor, fetchWithTimeout, SarvamSttProvider, type SttProvider, type SttResult } from "./sarvam";

export type GroqSttSettings = NonNullable<ServerConfig["groqStt"]>;

/** Languages Whisper knows, by the first part of our BCP-47 code. Odia is not one of them. */
const WHISPER_LANGUAGES = new Set(["gu", "en", "hi", "mr", "bn", "ta", "te", "kn", "pa", "ml"]);

type Segment = { avg_logprob?: number; no_speech_prob?: number; compression_ratio?: number };

/** Whisper's own published cut-offs for silence and for text that repeats itself. */
const isSilence = (s: Segment) => (s.no_speech_prob ?? 0) > 0.6 && (s.avg_logprob ?? 0) < -1;
const isLooping = (s: Segment) => (s.compression_ratio ?? 0) > 2.4;

export class GroqSttProvider implements SttProvider {
  readonly name = "groq";
  constructor(private config: GroqSttSettings, private backup: SttProvider, private fetchImpl: typeof fetch = fetch) {}

  async transcribe(audio: Blob, lang: string): Promise<SttResult> {
    const started = Date.now();
    const iso = lang.split("-")[0];
    if (lang !== "unknown" && !WHISPER_LANGUAGES.has(iso)) return this.backup.transcribe(audio, lang);
    try {
      const form = new FormData();
      form.append("file", new Blob([audio], { type: baseMime(audio.type) }), "speech" + extensionFor(audio.type));
      form.append("model", this.config.model);
      form.append("temperature", "0");
      form.append("response_format", "verbose_json");
      if (lang !== "unknown") form.append("language", iso);
      const res = await fetchWithTimeout(
        `${this.config.apiBase}/audio/transcriptions`,
        { method: "POST", headers: { authorization: `Bearer ${this.config.apiKey}` }, body: form },
        this.config.timeoutMs,
        this.fetchImpl,
      );
      if (!res.ok) throw errorFromStatus(res.status);
      const data = (await res.json().catch(() => null)) as { text?: unknown; segments?: Segment[] } | null;
      const segments = Array.isArray(data?.segments) ? data.segments : [];
      const transcript = typeof data?.text === "string" ? data.text.trim() : "";
      if (!transcript || (segments.length > 0 && segments.every(isSilence))) throw new SpeechError("no_speech");
      if (segments.some(isLooping)) throw new SpeechError("provider_error");
      return { transcript, languageCode: lang === "unknown" ? null : lang, ms: Date.now() - started };
    } catch (err) {
      if (!(err instanceof SpeechError)) throw err;
      if (err.code === "no_speech") throw err;
      logEvent("warn", "stt.groq_backup", { code: err.code });
      const result = await this.backup.transcribe(audio, lang);
      return { ...result, ms: Date.now() - started };
    }
  }
}

/** Picks the speech-to-text service named by STT_PROVIDER (docs/STT_PROVIDERS.md). */
export function createSttProvider(config: Pick<ServerConfig, "sarvam" | "groqStt">, fetchImpl: typeof fetch = fetch): SttProvider {
  if (!config.sarvam) throw new SpeechError("no_key");
  const sarvam = new SarvamSttProvider(config.sarvam, fetchImpl);
  return config.groqStt ? new GroqSttProvider(config.groqStt, sarvam, fetchImpl) : sarvam;
}
