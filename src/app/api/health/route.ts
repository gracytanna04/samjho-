// GET /api/health → { keyPresent, mode, sttOk, ttsOk, ... }
// Developer check that the Sarvam key works (one tiny live TTS + STT call).
// Only available in development, or in production with ?dev=1 (rate limited,
// cached for 60 s). Never returns the key, not even partly.

import { connection, NextResponse } from "next/server";
import { checkHealth } from "@/server/speech/health";
import { allowRequest, clientKey } from "@/server/speech/limits";
import { aiMetricsSnapshot } from "@/server/aiMetrics";

export async function GET(request: Request) {
  await connection();
  const dev = process.env.NODE_ENV !== "production" || new URL(request.url).searchParams.get("dev") === "1";
  if (!dev) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!allowRequest(`health:${clientKey(request)}`, 6)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  return NextResponse.json({ ...(await checkHealth()), ai: aiMetricsSnapshot() }, { headers: { "cache-control": "no-store" } });
}
