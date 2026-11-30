import "server-only";

// Simple in-memory protection for the paid speech routes:
//   - a per-IP rate limit (requests per minute), and
//   - a daily budget (TTS characters and STT requests) for this server instance.
// Note: on serverless hosting each instance keeps its own counters, so these are
// a safety net, not an exact global limit. Set a spend limit in the Sarvam
// dashboard as well.
// Only counts are kept: no text, no audio, no IPs are logged.

const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();
let day = "";
let charsToday = 0;
let sttToday = 0;
let translateToday = 0;
let llmTokensToday = 0;

function rollDay(now: number) {
  const d = new Date(now).toISOString().slice(0, 10);
  if (d !== day) {
    day = d;
    charsToday = 0;
    sttToday = 0;
    translateToday = 0;
    llmTokensToday = 0;
  }
}

/** True if this IP may make another request now (and records it). */
export function allowRequest(key: string, perMinute: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= perMinute) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return true;
}

/** Reserves TTS characters from today's budget. False when it would go over. */
export function spendChars(n: number, limit: number, now = Date.now()): boolean {
  rollDay(now);
  if (charsToday + n > limit) return false;
  charsToday += n;
  return true;
}

/** Reserves translator characters from today's budget. */
export function spendTranslate(n: number, limit: number, now = Date.now()): boolean {
  rollDay(now);
  if (translateToday + n > limit) return false;
  translateToday += n;
  return true;
}

/** Reserves one STT request from today's budget. */
export function spendStt(limit: number, now = Date.now()): boolean {
  rollDay(now);
  if (sttToday + 1 > limit) return false;
  sttToday += 1;
  return true;
}

/**
 * Reserves an estimated number of language-model tokens from today's budget (optional /api/understand
 * and /api/grade). The estimate is taken before the call, so the budget is never overshot by more than one call.
 */
export function spendLlmTokens(n: number, limit: number, now = Date.now()): boolean {
  rollDay(now);
  if (llmTokensToday + n > limit) return false;
  llmTokensToday += n;
  return true;
}

/** Rough token estimate for one model call: input characters / 3 plus the reply allowance. */
export function estimateLlmTokens(inputChars: number, maxOutputTokens: number): number {
  return Math.ceil(inputChars / 3) + maxOutputTokens;
}

export function usageToday(now = Date.now()) {
  rollDay(now);
  return { chars: charsToday, stt: sttToday };
}

/** Best-effort client address for rate limiting (never logged). */
export function clientKey(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "local").trim() || "local";
}

export function resetLimitsForTests() {
  hits.clear();
  day = "";
  charsToday = 0;
  sttToday = 0;
  translateToday = 0;
  llmTokensToday = 0;
}
