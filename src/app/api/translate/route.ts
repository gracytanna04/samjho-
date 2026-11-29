// POST /api/translate { text, from } → { text }
// Turns what the person typed or said in an extra language (Hindi, Tamil, …) into English,
// so Samjho's tested English grader and safety rules decide. Secrets are hidden BEFORE the
// text leaves this server; nothing is stored or logged.

import { connection, NextResponse } from "next/server";
import { getServerConfig } from "@/server/config";
import { translateText } from "@/server/translate/sarvamTranslate";
import { allowRequest, clientKey, spendTranslate } from "@/server/speech/limits";
import { redactSecrets } from "@/lib/redact";
import { matrixEntry } from "@/config/languages";
import { EXTRA_LANGS } from "@/i18n/extra/registry";

export async function POST(request: Request) {
  await connection();
  const config = getServerConfig();
  if (!config.translate || !config.sarvam) return NextResponse.json({ error: "translation_off" }, { status: 503 });
  if (!allowRequest(clientKey(request), config.limits.perMinute)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = (await request.json().catch(() => null)) as { text?: unknown; from?: unknown } | null;
  const from = typeof body?.from === "string" ? body.from : "";
  if (!(EXTRA_LANGS as readonly string[]).includes(from)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { text } = redactSecrets(typeof body?.text === "string" ? body.text.slice(0, 1500) : "");
  if (!text.trim()) return NextResponse.json({ text: "" });
  if (!spendTranslate(text.length, config.limits.dailyTranslateChars)) return NextResponse.json({ error: "budget_exhausted" }, { status: 429 });
  try {
    const english = await translateText(text, matrixEntry(from)!.sttCode, "en-IN", config.sarvam);
    return NextResponse.json({ text: english }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "provider_error" }, { status: 502 });
  }
}
