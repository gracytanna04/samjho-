// GET /api/speech/status → { live: boolean, voices: { gu: "model/speaker", ... } }
// Tells the browser whether real speech is configured, and which voice is used
// (so cached audio is never played in the wrong voice). Never returns the key.

import { connection, NextResponse } from "next/server";
import { getSarvamConfig } from "@/server/speech/config";

export async function GET() {
  await connection(); // always check at request time, never at build time
  const config = getSarvamConfig();
  if (!config) return NextResponse.json({ live: false, voices: {} });
  const voices = Object.fromEntries(
    Object.entries(config.speakers).map(([lang, speaker]) => [lang, `${config.ttsModel}/${speaker}`]),
  );
  return NextResponse.json({ live: true, voices });
}
