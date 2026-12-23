// Browser-side speech providers that call OUR server routes.
// They never see the API key: the server adds it (POST /api/stt, POST /api/tts).

import type { LanguageCode } from "@/i18n/languages";
import { isSpeechErrorCode, SpeechError } from "@/lib/speechErrors";
import type { SpeechInputProvider, SpeechOutputProvider, Transcript } from "../types";
import { noteVoiceFailure } from "@/voice/voiceHealth";
import { recordingToWav } from "@/voice/wav";
import type { Pace } from "@/voice/pace";

async function readError(res: Response): Promise<SpeechError> {
  const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
  return new SpeechError(isSpeechErrorCode(data?.error) ? data.error : "provider_error");
}

async function safeFetch(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") throw err;
    throw new SpeechError("network");
  }
}

export type HttpTranscript = Transcript & { redacted: boolean; heardLanguage: string | null };

export class HttpSpeechInput implements SpeechInputProvider {
  readonly name = "samjho-server-stt";
  readonly isDemo = false;

  supportsLanguage(): boolean {
    return true;
  }

  async transcribe(audio: Blob, language: LanguageCode, signal?: AbortSignal): Promise<HttpTranscript> {
    const wav = await recordingToWav(audio);
    const form = new FormData();
    form.append("audio", wav, wav.type.startsWith("audio/wav") ? "speech.wav" : "speech");
    form.append("language", language);
    const res = await safeFetch("/api/stt", { method: "POST", body: form, signal });
    if (!res.ok) {
      const err = await readError(res);
      noteVoiceFailure(err.code);
      throw err;
    }
    const data = (await res.json()) as { transcript: string; redacted?: boolean; languageCode?: string | null };
    return { text: data.transcript, language, redacted: Boolean(data.redacted), heardLanguage: data.languageCode ?? null };
  }
}

export class HttpSpeechOutput implements SpeechOutputProvider {
  readonly name = "samjho-server-tts";
  readonly isDemo = false;

  supportsLanguage(): boolean {
    return true;
  }

  async speak(text: string, language: LanguageCode, signal?: AbortSignal, pace: Pace = "normal"): Promise<Blob> {
    const res = await safeFetch("/api/tts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, languageCode: language, pace }),
      signal,
    });
    if (!res.ok) {
      const err = await readError(res);
      noteVoiceFailure(err.code);
      throw err;
    }
    return res.blob();
  }
}
