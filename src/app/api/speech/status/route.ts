// GET /api/speech/status → { live, mode, voices: { gu: "model/speaker", ... }, llm, translate }
// Tells the browser whether real speech is configured, and which voice is used
// (so cached audio is never played in the wrong voice). Never returns the key.

import { connection, NextResponse } from "next/server";
import { getSarvamConfig } from "@/server/speech/config";
import { getLlmConfig } from "@/server/understanding/llm";
import { getServerConfig } from "@/server/config";

export async function GET() {
  await connection(); // always check at request time, never at build time
  const config = getSarvamConfig();
  const llm = getLlmConfig() !== null;
  if (!config) return NextResponse.json({ live: false, mode: "demo", voices: {}, llm, translate: false });
  // translate: extra languages (Hindi, Tamil, …) are machine-translated live by Sarvam.
  return NextResponse.json({ live: true, mode: "live", voices: config.voices, llm, translate: getServerConfig().translate });
}
