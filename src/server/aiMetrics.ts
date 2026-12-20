import "server-only";

// Counts for the AI layer on this server instance: calls, failures (rules decided
// alone), latency and tokens, per route. Numbers only: no text, no images, no IPs.
// Shown by GET /api/health?dev=1 so latency and cost can be measured on a real deployment.

export type AiRoute = "understand" | "grade" | "scan";
type Bucket = { calls: number; failures: number; ms: number[]; inTok: number; outTok: number; model: string };

const buckets = new Map<AiRoute, Bucket>();

export function recordAiCall(route: AiRoute, ok: boolean, usage: { inputTokens: number; outputTokens: number; ms: number; model: string } | null): void {
  const b = buckets.get(route) ?? { calls: 0, failures: 0, ms: [], inTok: 0, outTok: 0, model: "" };
  b.calls++;
  if (!ok) b.failures++;
  if (usage) {
    b.ms.push(usage.ms);
    if (b.ms.length > 500) b.ms.shift();
    b.inTok += usage.inputTokens;
    b.outTok += usage.outputTokens;
    b.model = usage.model;
  }
  buckets.set(route, b);
}

/** USD per million tokens (Anthropic price list as cached 2026-11-03; check before quoting). */
export const AI_PRICES: Record<string, { in: number; out: number }> = {
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-opus-5-5": { in: 4, out: 20 },
};

export function aiMetricsSnapshot() {
  const out: Record<string, unknown> = {};
  for (const [route, b] of buckets) {
    const sorted = [...b.ms].sort((x, y) => x - y);
    const price = AI_PRICES[b.model];
    out[route] = {
      model: b.model || null,
      calls: b.calls,
      failureRate: b.calls ? b.failures / b.calls : null,
      medianMs: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null,
      p90Ms: sorted.length ? sorted[Math.floor(sorted.length * 0.9)] : null,
      avgInputTokens: b.calls ? Math.round(b.inTok / b.calls) : null,
      avgOutputTokens: b.calls ? Math.round(b.outTok / b.calls) : null,
      estUsdPerCall: price && b.calls ? (b.inTok * price.in + b.outTok * price.out) / 1e6 / b.calls : null,
    };
  }
  return out;
}

export function resetAiMetricsForTests() {
  buckets.clear();
}
