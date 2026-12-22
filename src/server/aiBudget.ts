import "server-only";

// Daily limits for the paid AI calls: one for each visitor, one for everyone together.
//
// Without a shared store the counts live in this server instance's memory, so they are a
// safety net: hosting may run several instances, and each has its own count. With a Redis
// store (KV_REST_API_URL + KV_REST_API_TOKEN, the names Vercel's Upstash integration sets)
// all instances share one count. Either way, set a spend limit at the AI provider: that is the
// only hard cap.
//
// Visitors are counted by a daily-changing hash of their address. Addresses are never stored.

import { createHash } from "node:crypto";
import { clientKey } from "@/server/speech/limits";
import type { LlmConfig } from "@/server/understanding/llm";
import { logEvent } from "./monitor";

export type BudgetRefusal = "visitor_limit" | "budget_exhausted";

let day = "";
let total = 0;
const visitors = new Map<string, number>();

function inMemory(today: string, visitor: string, tokens: number, config: LlmConfig): BudgetRefusal | null {
  if (day !== today) {
    day = today;
    total = 0;
    visitors.clear();
  }
  const used = visitors.get(visitor) ?? 0;
  if (used + tokens > config.visitorDailyTokens) return "visitor_limit";
  if (total + tokens > config.dailyTokens) return "budget_exhausted";
  visitors.set(visitor, used + tokens);
  total += tokens;
  return null;
}

/** Adds to a shared counter for each key and returns the new values. Throws on any problem. */
async function addShared(url: string, token: string, keys: string[], amount: number): Promise<number[]> {
  const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(keys.flatMap((k) => [["INCRBY", k, amount], ["EXPIRE", k, 172_800]])),
    signal: AbortSignal.timeout(800),
  });
  if (!res.ok) throw new Error("shared store refused");
  const rows = (await res.json()) as { result?: unknown }[];
  const values = keys.map((_, i) => rows[i * 2]?.result);
  if (!values.every((v): v is number => typeof v === "number")) throw new Error("unexpected reply");
  return values;
}

/** Reserves an estimated number of tokens before a call. Null means go ahead. */
export async function reserveAiTokens(request: Request, tokens: number, config: LlmConfig, now = Date.now()): Promise<BudgetRefusal | null> {
  const today = new Date(now).toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${today}:${config.apiKey}:${clientKey(request)}`).digest("hex").slice(0, 24);
  const url = process.env.KV_REST_API_URL?.trim();
  const token = process.env.KV_REST_API_TOKEN?.trim();
  if (url && token) {
    try {
      // The visitor first: someone over their own limit must not use up everyone's.
      const [mine] = await addShared(url, token, [`samjho:ai:${today}:v:${visitor}`], tokens);
      if (mine > config.visitorDailyTokens) return "visitor_limit";
      const [all] = await addShared(url, token, [`samjho:ai:${today}:all`], tokens);
      return all > config.dailyTokens ? "budget_exhausted" : null;
    } catch {
      logEvent("warn", "ai_budget_store_failed"); // fall back to this instance's own count
    }
  }
  return inMemory(today, visitor, tokens, config);
}

export function resetAiBudgetForTests() {
  day = "";
  total = 0;
  visitors.clear();
}
