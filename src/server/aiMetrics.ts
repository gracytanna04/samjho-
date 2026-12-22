import "server-only";

// Counts for the AI layer on this server instance: calls, failures (rules decided
// alone), latency and tokens, per route. Numbers only: no text, no images, no IPs.
// Shown by GET /api/health?dev=1. Every call also writes one line to the server log
// (Vercel → Logs, event "ai_call"), which outlives this instance's memory.

import { aiCost } from "@/engine/aiPrices";
import type { AiResult } from "@/server/understanding/llm";
import { logEvent } from "./monitor";

export type AiRoute = "understand" | "grade" | "scan" | "answer";
type Bucket = { calls: number; failures: Record<string, number>; ms: number[]; inTok: number; outTok: number; model: string };

const buckets = new Map<AiRoute, Bucket>();

export function recordAiCall(route: AiRoute, { usage, failure }: Pick<AiResult<unknown>, "usage" | "failure">): void {
  const b = buckets.get(route) ?? { calls: 0, failures: {}, ms: [], inTok: 0, outTok: 0, model: "" };
  b.calls++;
  if (failure) b.failures[failure] = (b.failures[failure] ?? 0) + 1;
  b.ms.push(usage.ms);
  if (b.ms.length > 500) b.ms.shift();
  b.inTok += usage.inputTokens;
  b.outTok += usage.outputTokens;
  b.model = usage.model;
  buckets.set(route, b);
  logEvent(failure ? "warn" : "info", "ai_call", {
    route, ok: !failure, failure: failure ?? undefined, ms: usage.ms, inTok: usage.inputTokens, outTok: usage.outputTokens, model: usage.model,
  });
}

export function aiMetricsSnapshot() {
  const out: Record<string, unknown> = {};
  for (const [route, b] of buckets) {
    const sorted = [...b.ms].sort((x, y) => x - y);
    const failed = Object.values(b.failures).reduce((x, y) => x + y, 0);
    const cost = aiCost(b.model, b.inTok, b.outTok);
    out[route] = {
      model: b.model,
      calls: b.calls,
      failureRate: failed / b.calls,
      failures: b.failures,
      medianMs: sorted[Math.floor(sorted.length / 2)],
      p90Ms: sorted[Math.floor(sorted.length * 0.9)],
      avgInputTokens: Math.round(b.inTok / b.calls),
      avgOutputTokens: Math.round(b.outTok / b.calls),
      estUsdPerCall: cost === null ? null : cost / b.calls,
    };
  }
  return out;
}

export function resetAiMetricsForTests() {
  buckets.clear();
}
