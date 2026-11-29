// Browser-side speech providers that call OUR server routes.
// They never see the API key: the server adds it.

import type { LanguageCode } from "@/i18n/languages";
import { isSpeechErrorCode, SpeechError } from "@/lib/speechErrors";
import type { SpeechInputProvider, SpeechOutputProvider, Transcript } from "../types";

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

export type HttpTranscript = Transcript & { redacted: boolean };

export class HttpSpeechInput implements SpeechInputProvider {
  readonly name = "samjho-server-stt";
  readonly isDemo = false;

  supportsLanguage(): boolean {
    return true;
  }

  async transcribe(audio: Blob, language: LanguageCode, signal?: AbortSignal): Promise<HttpTranscript> {
    const form = new FormData();
    form.append("audio", audio, "speech");
    form.append("language", language);
    const res = await safeFetch("/api/speech/transcribe", { method: "POST", body: form, signal });
    if (!res.ok) throw await readError(res);
    const data = (await res.json()) as { transcript: string; redacted?: boolean };
    return { text: data.transcript, language, redacted: Boolean(data.redacted) };
  }
}

export class HttpSpeechOutput implements SpeechOutputProvider {
  readonly name = "samjho-server-tts";
  readonly isDemo = false;

  supportsLanguage(): boolean {
    return true;
  }

  async speak(text: string, language: LanguageCode, signal?: AbortSignal): Promise<Blob> {
    const res = await safeFetch("/api/speech/synthesize", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, language }),
      signal,
    });
    if (!res.ok) throw await readError(res);
    return res.blob();
  }
}
