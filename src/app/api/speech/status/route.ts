// GET /api/speech/status → { live: boolean }
// Tells the browser whether real speech is configured. Never returns the key.

import { connection, NextResponse } from "next/server";
import { getSarvamConfig } from "@/server/speech/config";

export async function GET() {
  await connection(); // always check at request time, never at build time
  return NextResponse.json({ live: getSarvamConfig() !== null });
}
