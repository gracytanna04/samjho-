// GET /api/speech/fixed-lines?lang=gu → { voice, lang, chunks: [{ key, text }] }
// Lists the fixed lesson lines to pre-generate as audio
// (used by scripts/pregenerate-audio.mjs). Contains only public lesson text.

import { connection, NextResponse } from "next/server";
import { getSarvamConfig } from "@/server/speech/config";
import { audioKey, pregenerateChunks } from "@/voice/fixedLines";

export async function GET(request: Request) {
  await connection();
  const lang = new URL(request.url).searchParams.get("lang");
  if (lang !== "gu" && lang !== "en") return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const config = getSarvamConfig();
  if (!config) return NextResponse.json({ error: "no_key" }, { status: 503 });
  const voice = config.voices[lang];
  if (!voice) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const chunks = pregenerateChunks(lang).map((text) => ({ key: audioKey(voice, lang, text), text }));
  return NextResponse.json({ voice, lang, chunks });
}
