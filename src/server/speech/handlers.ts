import "server-only";

// Request handlers for the speech routes. These are the ONLY places the
// speech keys are used (through sarvam.ts and groqStt.ts). Old routes /api/speech/transcribe and
// /api/speech/synthesize are kept as aliases of these.
//
//   POST /api/stt  multipart: audio (or file), language (id, BCP-47 or "unknown"), durationMs?
//                  → { transcript, languageCode, languageProbability?, ms, redacted }
//   POST /api/tts  JSON: { text, languageCode (or language), speaker?, pace?: "slow" | "normal" }
//                  → audio/mpeg, headers x-tts-ms, x-tts-chunks, x-redacted
//
// Never stores audio. Never logs transcripts or text (only codes, counts, timings).

import { NextResponse } from "next/server";
import { SpeechError } from "@/lib/speechErrors";
import { redactSecrets } from "@/lib/redact";
import { getServerConfig } from "@/server/config";
import { SarvamTtsProvider } from "./sarvam";
import { createSttProvider } from "./groqStt";
import { errorResponse } from "./respond";
import { logEvent } from "@/server/monitor";
import { isPace } from "@/voice/pace";
import { allowRequest, clientKey, spendChars, spendStt } from "./limits";
import { validateAudio, validateSpeaker, validateSttLanguage, validateText, validateTtsLanguage, voiceLanguageFor, spokenText } from "./validate";

function liveSettings() {
  const config = getServerConfig();
  if (!config.sarvam) throw new SpeechError("no_key");
  return config;
}

export async function handleStt(request: Request, fetchImpl: typeof fetch = fetch): Promise<Response> {
  try {
    const config = liveSettings();
    if (!allowRequest(`stt:${clientKey(request)}`, config.limits.perMinute)) throw new SpeechError("rate_limited");

    const form = await request.formData().catch(() => {
      throw new SpeechError("bad_request");
    });
    const lang = validateSttLanguage(form.get("language") ?? form.get("language_code"));
    const audio = await validateAudio(form.get("audio") ?? form.get("file"), form.get("durationMs"));
    if (!spendStt(config.limits.dailyStt)) throw new SpeechError("budget_exhausted");

    const result = await createSttProvider(config, fetchImpl).transcribe(audio, lang);
    // Hide anything that looks like an OTP, PIN, CVV, card number or password before it leaves the server.
    const { text, redacted } = redactSecrets(result.transcript);
    logEvent("info", "stt.ok", { ms: result.ms });
    return NextResponse.json(
      {
        transcript: text,
        languageCode: result.languageCode,
        ...(result.languageProbability !== undefined ? { languageProbability: result.languageProbability } : {}),
        ms: result.ms,
        redacted,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (err) {
    return errorResponse(err, "stt");
  }
}

export async function handleTts(request: Request, fetchImpl: typeof fetch = fetch): Promise<Response> {
  try {
    const config = liveSettings();
    if (!allowRequest(`tts:${clientKey(request)}`, 3 * config.limits.perMinute)) throw new SpeechError("rate_limited");

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) throw new SpeechError("bad_request");
    const asked = validateTtsLanguage(body.languageCode ?? body.language);
    const text = spokenText(validateText(body.text));
    const langId = voiceLanguageFor(text, asked);
    const speaker = langId === asked ? validateSpeaker(body.speaker) : undefined;
    if (!spendChars(text.length, config.limits.dailyChars)) throw new SpeechError("budget_exhausted");

    const out = await new SarvamTtsProvider(config.sarvam!, fetchImpl).synthesize(text, langId, { speaker, pace: isPace(body.pace) ? body.pace : undefined });
    logEvent("info", "tts.ok", { ms: out.ms, chars: out.chars, chunks: out.chunks });
    return new Response(out.audio as BodyInit, {
      headers: {
        "content-type": out.mime,
        "cache-control": "no-store",
        "x-tts-ms": String(out.ms),
        "x-tts-chunks": String(out.chunks),
        "x-tts-voice": `${out.voice.model}/${out.voice.speaker}`,
        "x-redacted": out.redacted ? "1" : "0",
      },
    });
  } catch (err) {
    return errorResponse(err, "tts");
  }
}
