import "server-only";

// Sarvam machine translation (docs checked 2026-11-30, docs.sarvam.ai/api-reference/text/translate-text):
//   POST {base}/translate  JSON: input (≤1000 chars for mayura:v1), source_language_code,
//        target_language_code, model, mode, numerals_format → { translated_text, source_language_code }
//   Auth header: api-subscription-key
// Used for (1) the app's own English text → an extra language (cached; see /api/i18n), and
// (2) what the person typed or said in an extra language → English, so the tested
// English grader and safety rules decide (see /api/translate). User text is redacted first.
// Nothing here logs text: only codes and timings.

import { SpeechError } from "@/lib/speechErrors";
import { errorFromStatus, withRetry } from "@/server/speech/sarvam";
import type { SarvamSettings } from "@/server/config";

export const TRANSLATE_MODEL = "mayura:v1";
export const MAX_INPUT = 1000;

/** Splits long text at sentence ends so each piece fits the translator's limit. */
export function splitForTranslate(text: string, max = MAX_INPUT): string[] {
  if (text.length <= max) return [text];
  const parts: string[] = [];
  let cur = "";
  for (const s of text.split(/(?<=[.!?।])\s+/)) {
    if ((cur + " " + s).trim().length > max && cur) {
      parts.push(cur.trim());
      cur = s;
    } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts.flatMap((p) => (p.length <= max ? [p] : p.match(new RegExp(`.{1,${max}}`, "gs")) ?? []));
}

export async function translateText(
  text: string,
  from: string,
  to: string,
  config: Pick<SarvamSettings, "apiKey" | "apiBase" | "timeoutMs">,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const pieces = splitForTranslate(text);
  const out: string[] = [];
  for (const piece of pieces) {
    const once = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), config.timeoutMs);
      try {
        const res = await fetchImpl(`${config.apiBase}/translate`, {
          method: "POST",
          headers: { "api-subscription-key": config.apiKey, "content-type": "application/json" },
          body: JSON.stringify({
            input: piece,
            source_language_code: from,
            target_language_code: to,
            model: TRANSLATE_MODEL,
            // Everyday spoken style reads more naturally to elders than formal/bookish words.
            mode: "modern-colloquial",
            numerals_format: "international",
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw errorFromStatus(res.status);
        const data = (await res.json().catch(() => null)) as { translated_text?: unknown } | null;
        if (typeof data?.translated_text !== "string" || !data.translated_text.trim()) throw new SpeechError("provider_error");
        return data.translated_text.trim();
      } catch (err) {
        if (err instanceof SpeechError) throw err;
        if (err instanceof Error && err.name === "AbortError") throw new SpeechError("timeout");
        throw new SpeechError("network");
      } finally {
        clearTimeout(timer);
      }
    };
    out.push(await withRetry(once));
  }
  return out.join(" ");
}

/** Runs tasks with at most `n` at a time. */
export async function pool<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}
