// Audit P1.5: the optional model routes (/api/understand, /api/grade) are rate limited and have a daily token budget.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => {} }));
const nothing = { value: null, failure: "timeout", usage: { model: "m", ms: 1, inputTokens: 0, outputTokens: 0 } };
const calls = { understand: 0, grade: 0 };
vi.mock("@/server/understanding/llm", async (orig) => {
  const real = await orig<typeof import("@/server/understanding/llm")>();
  return {
    ...real,
    interpretUtterance: async () => {
      calls.understand++;
      return nothing;
    },
    gradeTeachBack: async () => {
      calls.grade++;
      return nothing;
    },
    llmGraderEnabled: () => true,
  };
});

import { resetLimitsForTests as resetRates } from "@/server/speech/limits";
import { resetAiBudgetForTests } from "@/server/aiBudget";
import { POST as understand } from "./route";
import { POST as grade } from "../grade/route";

const resetLimitsForTests = () => { resetRates(); resetAiBudgetForTests(); };
const req = (url: string, body: object, ip = "203.0.113.7") =>
  new Request(`http://local${url}`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) });

beforeEach(() => {
  resetLimitsForTests();
  calls.understand = 0;
  calls.grade = 0;
  vi.stubEnv("LLM_PROVIDER", "anthropic");
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key-not-real");
});
afterEach(() => vi.unstubAllEnvs());

describe("model routes: rate limit and daily token budget", () => {
  it("/api/understand: the request over the per-minute limit gets 429 and makes no model call", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "2");
    const r1 = await understand(req("/api/understand", { text: "what is otp", language: "en" }));
    const r2 = await understand(req("/api/understand", { text: "what is otp", language: "en" }));
    const r3 = await understand(req("/api/understand", { text: "what is otp", language: "en" }));
    expect([r1.status, r2.status, r3.status]).toEqual([200, 200, 429]);
    expect(calls.understand).toBe(2);
    // another person is not affected
    expect((await understand(req("/api/understand", { text: "what is otp", language: "en" }, "198.51.100.1"))).status).toBe(200);
  });
  it("/api/understand: stops at the daily token budget", async () => {
    vi.stubEnv("LLM_DAILY_TOKEN_BUDGET", "4000");
    const r1 = await understand(req("/api/understand", { text: "what is otp", language: "en" }));
    const r2 = await understand(req("/api/understand", { text: "what is otp", language: "en" }));
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(429);
    expect(await r2.json()).toEqual({ error: "budget_exhausted" });
    expect(calls.understand).toBe(1);
  });
  it("one visitor over their own daily limit does not stop another", async () => {
    vi.stubEnv("LLM_VISITOR_DAILY_TOKENS", "4000");
    const ask = (ip: string) => understand(req("/api/understand", { text: "what is otp", language: "en" }, ip));
    expect((await ask("203.0.113.7")).status).toBe(200);
    expect(await (await ask("203.0.113.7")).json()).toEqual({ error: "visitor_limit" });
    expect((await ask("198.51.100.1")).status).toBe(200);
  });
  it("/api/grade: rate limited and budgeted too", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "1");
    const body = { text: "never share it, it confirms my payment", language: "en", conceptId: "otp" };
    expect((await grade(req("/api/grade", body))).status).toBe(200);
    expect((await grade(req("/api/grade", body))).status).toBe(429);
    resetLimitsForTests();
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "30");
    vi.stubEnv("LLM_DAILY_TOKEN_BUDGET", "100");
    expect((await grade(req("/api/grade", body))).status).toBe(429);
    expect(calls.grade).toBe(1);
  });
});
