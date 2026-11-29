// GET /api/ping → { ok: true, mode } for uptime checks. Free: never calls Sarvam.
import { connection, NextResponse } from "next/server";
import { getServerConfig } from "@/server/config";

export async function GET() {
  await connection();
  return NextResponse.json({ ok: true, mode: getServerConfig().voiceMode }, { headers: { "cache-control": "no-store" } });
}
