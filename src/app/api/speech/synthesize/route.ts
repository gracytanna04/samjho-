// POST /api/speech/synthesize  (JSON: { text, language })
// → audio/mpeg bytes
// Text-to-speech happens on the server so the API key stays secret.

import { getSarvamConfig } from "@/server/speech/config";
import { SarvamSpeechOutput } from "@/server/speech/sarvam";
import { validateLanguage, validateText } from "@/server/speech/validate";
import { errorResponse } from "@/server/speech/respond";
import { SpeechError } from "@/lib/speechErrors";

export async function POST(request: Request) {
  try {
    const config = getSarvamConfig();
    if (!config) throw new SpeechError("no_key");

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) throw new SpeechError("bad_request");
    const language = validateLanguage(body.language);
    const text = validateText(body.text);

    const audio = await new SarvamSpeechOutput(config).speak(text, language);
    return new Response(audio, {
      headers: { "content-type": "audio/mpeg", "cache-control": "no-store" },
    });
  } catch (err) {
    return errorResponse(err);
  }
}
