import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { reserveAiTokens, resetAiBudgetForTests } from "./aiBudget";
import { getLlmConfig } from "./understanding/llm";

const config = { ...getLlmConfig({ ANTHROPIC_API_KEY: "test-key-not-real-1234" })!, dailyTokens: 250, visitorDailyTokens: 100 };
const from = (ip: string) => new Request("http://local/", { headers: { "x-forwarded-for": ip } });
const DAY = Date.UTC(2026, 11, 22, 10);

beforeEach(resetAiBudgetForTests);
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("daily AI limits", () => {
  it("limits one visitor without stopping others, and everyone together", async () => {
    expect(await reserveAiTokens(from("1.1.1.1"), 100, config, DAY)).toBeNull();
    expect(await reserveAiTokens(from("1.1.1.1"), 1, config, DAY)).toBe("visitor_limit");
    expect(await reserveAiTokens(from("2.2.2.2"), 100, config, DAY)).toBeNull();
    expect(await reserveAiTokens(from("3.3.3.3"), 100, config, DAY)).toBe("budget_exhausted");
    expect(await reserveAiTokens(from("1.1.1.1"), 100, config, DAY + 86_400_000)).toBeNull(); // a new day
  });

  it("uses the shared store when there is one, and never sends it an address", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://store.test/");
    vi.stubEnv("KV_REST_API_TOKEN", "t");
    const counts = new Map<string, number>();
    const bodies: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
      bodies.push(init.body);
      const out = (JSON.parse(init.body) as [string, string, number][]).map(([op, key, n]) => {
        if (op === "INCRBY") counts.set(key, (counts.get(key) ?? 0) + n);
        return { result: op === "INCRBY" ? counts.get(key) : 1 };
      });
      return new Response(JSON.stringify(out));
    });
    expect(await reserveAiTokens(from("1.1.1.1"), 100, config, DAY)).toBeNull();
    resetAiBudgetForTests(); // another server instance: the shared count still holds
    expect(await reserveAiTokens(from("1.1.1.1"), 100, config, DAY)).toBe("visitor_limit");
    expect(bodies.join()).not.toContain("1.1.1.1");
  });

  it("falls back to its own count when the store fails", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://store.test");
    vi.stubEnv("KV_REST_API_TOKEN", "t");
    vi.stubGlobal("fetch", async () => { throw new Error("down"); });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await reserveAiTokens(from("1.1.1.1"), 100, config, DAY)).toBeNull();
    expect(await reserveAiTokens(from("1.1.1.1"), 1, config, DAY)).toBe("visitor_limit");
  });
});
