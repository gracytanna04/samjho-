// POST /api/scan  multipart/form-data { image: File (JPG/PNG/WEBP, ≤ 5 MB), language: "gu" | "en" | … }
// → { enabled: false }                         no AI configured: the screen asks the person to type or speak instead
// → { enabled: true, extraction, links }       extraction is validated and REDACTED; links are rule-checked hostnames
// → { enabled: true, extraction: null }        the AI could not read it (failure, refusal, malformed output)
// → 400 { error } / 413 / 429                  bad file, too big, rate limited, budget exhausted
//
// The image is held in memory only, sent once to the AI provider, and wiped.
// Nothing here decides the verdict: the browser runs the rule engine and the
// hybrid decision on the redacted text (src/engine/hybrid.ts).

import { connection, NextResponse } from "next/server";
import { getLlmConfig, scanScreenshot, SCAN_MAX_OUTPUT_TOKENS } from "@/server/understanding/llm";
import { recordAiCall } from "@/server/aiMetrics";
import { reserveAiTokens } from "@/server/aiBudget";
import { checkImage, MAX_REQUEST_BYTES, wipeImage } from "@/server/scan/image";
import { allowRequest, clientKey } from "@/server/speech/limits";
import { redactSecrets } from "@/lib/redact";
import { analyseUrl, checkLinks, type LinkFinding } from "@/engine/linkCheck";

/** A screenshot costs roughly 1,600 input tokens for the image plus the prompt (estimate for the daily budget). */
const SCAN_TOKEN_ESTIMATE = 3_200 + SCAN_MAX_OUTPUT_TOKENS;

const noStore = { "cache-control": "no-store" };

export async function POST(request: Request) {
  await connection();
  const config = getLlmConfig();
  if (!config) return NextResponse.json({ enabled: false }, { headers: noStore });
  if (!allowRequest(`scan:${clientKey(request)}`, Math.max(3, Math.floor(config.perMinute / 3)))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: noStore });
  }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_REQUEST_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413, headers: noStore });

  let bytes: Uint8Array | null = null;
  try {
    const form = await request.formData().catch(() => null);
    const file = form?.get("image");
    const language = typeof form?.get("language") === "string" ? String(form?.get("language")).slice(0, 5) : "en";
    if (!(file instanceof Blob)) return NextResponse.json({ error: "missing" }, { status: 400, headers: noStore });
    if (file.size > MAX_REQUEST_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413, headers: noStore });
    bytes = new Uint8Array(await file.arrayBuffer());
    const check = checkImage(bytes);
    if (!check.ok) return NextResponse.json({ error: check.error }, { status: check.error === "too_large" ? 413 : 400, headers: noStore });

    const refused = await reserveAiTokens(request, SCAN_TOKEN_ESTIMATE, config);
    if (refused) return NextResponse.json({ error: "budget_exhausted" }, { status: 429, headers: noStore });
    const result = await scanScreenshot(Buffer.from(check.bytes).toString("base64"), check.mediaType, language, config);
    recordAiCall("scan", result);
    const raw = result.value;
    if (!raw) return NextResponse.json({ enabled: true, extraction: null }, { headers: noStore });

    // Links are checked on the text BEFORE redaction (redaction can hide parts of a link); only hostnames leave.
    const links: LinkFinding[] = checkLinks(raw.extractedText);
    for (const host of raw.links) {
      if (links.some((l) => l.host === host)) continue;
      const f = analyseUrl(host);
      if (f) links.push(f);
    }
    const { text } = redactSecrets(raw.extractedText);
    return NextResponse.json({ enabled: true, extraction: { ...raw, extractedText: text, englishText: redactSecrets(raw.englishText).text }, links: links.slice(0, 10) }, { headers: noStore });
  } finally {
    wipeImage(bytes);
  }
}
