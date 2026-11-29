// POST /api/speech/transcribe  (multipart form: audio, language)
// → { transcript: string, redacted: boolean }
// The browser sends audio here; only this server talks to Sarvam with the key.

import { NextResponse } from "next/server";
import { getSarvamConfig } from "@/server/speech/config";
import { SarvamSpeechInput } from "@/server/speech/sarvam";
import { validateAudio, validateLanguage } from "@/server/speech/validate";
import { errorResponse } from "@/server/speech/respond";
import { SpeechError } from "@/lib/speechErrors";
import { redactSecrets } from "@/lib/redact";

export async function POST(request: Request) {
  try {
    const config = getSarvamConfig();
    if (!config) throw new SpeechError("no_key");

    const form = await request.formData().catch(() => {
      throw new SpeechError("bad_request");
    });
    const language = validateLanguage(form.get("language"));
    const audio = validateAudio(form.get("audio"));

    const result = await new SarvamSpeechInput(config).transcribe(audio, language);
    // Hide anything that looks like an OTP, PIN, CVV or card number before it
    // leaves the server.
    const { text, redacted } = redactSecrets(result.text);
    return NextResponse.json({ transcript: text, redacted });
  } catch (err) {
    return errorResponse(err);
  }
}
