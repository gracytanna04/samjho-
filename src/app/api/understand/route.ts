// POST /api/understand  { text, language, mode?, question? }
// → { enabled: false } when no language model is configured (the default)
// → { enabled: true, hint: UnderstandingHint | null }
// Text is redacted on the server before anything leaves it.

import { connection, NextResponse } from "next/server";
import { getLlmConfig, interpretUtterance } from "@/server/understanding/llm";
import { redactSecrets } from "@/lib/redact";

export async function POST(request: Request) {
  await connection();
  const config = getLlmConfig();
  if (!config) return NextResponse.json({ enabled: false });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const raw = typeof body?.text === "string" ? body.text : "";
  const language = body?.language === "gu" ? "gu" : "en";
  const mode = typeof body?.mode === "string" ? body.mode.slice(0, 20) : "idle";
  const question = typeof body?.question === "string" ? redactSecrets(body.question.slice(0, 300)).text : undefined;
  const { text } = redactSecrets(raw.slice(0, 500));
  if (text.trim().length < 2) return NextResponse.json({ enabled: true, hint: null });
  const hint = await interpretUtterance(text, language, { mode, question }, config);
  return NextResponse.json({ enabled: true, hint }, { headers: { "cache-control": "no-store" } });
}
