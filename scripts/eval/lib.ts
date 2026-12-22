// Shared by the evaluation scripts.
import { existsSync, readFileSync } from "node:fs";
import { aiCost } from "@/engine/aiPrices";
import type { LlmUsage } from "@/server/understanding/llm";

export type Row = { id: string; lang: "en" | "gu"; label: "scam" | "safe" | "ambiguous"; text: string; category?: string; style?: string };

export function load<T>(file: string): T[] {
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { cases: T[] }).cases : [];
}

/** True only when the person running this asked for real, paid AI calls. */
export const LIVE = process.env.EVAL_LIVE_AI === "1";
/** Set when the calls go to a stand-in server: the report then says so, loudly. */
export const SIMULATED = LIVE && [[process.env.ANTHROPIC_BASE_URL, "api.anthropic.com"], [process.env.GROQ_API_BASE, "api.groq.com"]].some(([url, real]) => url && new URL(url).host !== real);
/** Reports go to docs/, or to EVAL_OUT (used for simulated runs, so they never land in the docs). */
export const outDir = process.env.EVAL_OUT ?? (SIMULATED ? "eval-out" : "docs");

/**
 * For a free plan with small limits: EVAL_MAX_PER_JOB caps how many calls each job makes, and
 * EVAL_TOKENS_PER_MINUTE spaces the calls out so the provider does not refuse them.
 */
export const MAX_PER_JOB = Number(process.env.EVAL_MAX_PER_JOB) || Infinity;
const TOKENS_PER_MINUTE = Number(process.env.EVAL_TOKENS_PER_MINUTE) || Infinity;
let free = 0;
export async function waitForTurn(tokens: number): Promise<void> {
  const at = Math.max(Date.now(), free);
  free = at + (60_000 * tokens) / TOKENS_PER_MINUTE;
  await new Promise((r) => setTimeout(r, at - Date.now()));
}

/** Runs `fn` on every item, a few at a time, keeping the order. */
export async function inParallel<T, R>(items: T[], fn: (item: T) => Promise<R>, atOnce = 4): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: atOnce }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

/** Failures, speed and cost of one kind of call. `waitMs` is how long the app waits before it goes on without the AI. */
export class CallLog {
  private usages: LlmUsage[] = [];
  private failures: Record<string, number> = {};
  constructor(readonly name: string, readonly waitMs: number) {}

  add({ usage, failure }: { usage: LlmUsage; failure: string | null }) {
    this.usages.push(usage);
    if (failure) this.failures[failure] = (this.failures[failure] ?? 0) + 1;
  }
  get calls() { return this.usages.length; }
  get failed() { return Object.values(this.failures).reduce((a, b) => a + b, 0); }
  get cost(): number | null {
    const costs = this.usages.map((u) => aiCost(u.model, u.inputTokens, u.outputTokens));
    return costs.some((c) => c === null) ? null : (costs as number[]).reduce((a, b) => a + b, 0);
  }
  static header = [
    "| Call | Calls | Failed | Median time | 90% within | In time for the app | Tokens in / out | Cost per 1,000 calls |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  row(): string {
    const n = this.calls;
    const ms = this.usages.map((u) => u.ms).sort((a, b) => a - b);
    const avg = (k: "inputTokens" | "outputTokens") => Math.round(this.usages.reduce((a, u) => a + u[k], 0) / Math.max(1, n));
    const why = Object.entries(this.failures).map(([k, v]) => `${k} ${v}`).join(", ");
    const inTime = this.usages.filter((u) => u.ms <= this.waitMs).length;
    return `| ${this.name} | ${n} | ${this.failed} (${pct(this.failed, n)})${why ? `: ${why}` : ""} | ${ms[Math.floor(n / 2)] ?? 0} ms | ${ms[Math.floor(n * 0.9)] ?? 0} ms | ${pct(inTime, n)} (≤ ${this.waitMs / 1000} s) | ${avg("inputTokens")} / ${avg("outputTokens")} | ${this.cost === null ? "price not listed" : `$${((this.cost / Math.max(1, n)) * 1000).toFixed(2)}`} |`;
  }
}

export const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "n/a");
export const of = (a: number, b: number) => `${a} / ${b} (${pct(a, b)})`;
export const today = () => new Date().toISOString().slice(0, 10);
