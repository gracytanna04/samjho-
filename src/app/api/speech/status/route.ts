// GET /api/speech/status → { live, mode, voices: { gu: "model/speaker", ... }, llm, translate, previewLangs }
// Tells the browser whether real speech is configured, and which voice is used
// (so cached audio is never played in the wrong voice). Never returns the key.

import { connection, NextResponse } from "next/server";
import { getSarvamConfig } from "@/server/speech/config";
import { getLlmConfig } from "@/server/understanding/llm";
import { getServerConfig } from "@/server/config";
import { previewLanguages } from "@/server/translate/store";

export async function GET() {
  await connection(); // always check at request time, never at build time
  const config = getSarvamConfig();
  const llm = getLlmConfig() !== null;
  if (!config) return NextResponse.json({ live: false, mode: "demo", voices: {}, llm, translate: false, previewLangs: [] });
  // previewLangs: machine-translated languages whose app text is frozen (already paid for and
  // checked). Only these are offered; visitors never make the server translate anything.
  const translate = getServerConfig().translate;
  return NextResponse.json({ live: true, mode: "live", voices: config.voices, llm, translate, previewLangs: translate ? previewLanguages() : [] });
}
