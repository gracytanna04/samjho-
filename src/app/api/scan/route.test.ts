// /api/scan: file checks from the bytes, size limits, AI off/failure fallbacks,
// redaction of the text that was read, rule-based link checks, and no verdict from the AI.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => {} }));
const state: { calls: number; reply: unknown; lastBase64: string } = { calls: 0, reply: null, lastBase64: "" };
vi.mock("@/server/understanding/llm", async (orig) => {
  const real = await orig<typeof import("@/server/understanding/llm")>();
  const { validateScanExtraction } = await import("@/engine/aiOutput");
  return {
    ...real,
    scanScreenshot: async (b64: string) => {
      state.calls++;
      state.lastBase64 = b64;
      const value = validateScanExtraction(state.reply); // the real function validates too
      return { value, failure: value ? null : "bad_output", usage: { model: "m", ms: 1, inputTokens: 0, outputTokens: 0 } };
    },
  };
});

import { resetLimitsForTests } from "@/server/speech/limits";
import { resetAiBudgetForTests } from "@/server/aiBudget";
import { POST } from "./route";

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...new Array(2000).fill(7)]);
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(2000).fill(1)]);
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, ...new Array(2000).fill(2)]);
const SVG = new TextEncoder().encode(`<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script>${" ".repeat(2000)}</svg>`);

function req(bytes: Uint8Array | null, ip = "203.0.113.9", type = "image/png") {
  const form = new FormData();
  if (bytes) form.append("image", new Blob([bytes.slice().buffer as ArrayBuffer], { type }), "x.png");
  form.append("language", "gu");
  return new Request("http://local/api/scan", { method: "POST", body: form, headers: { "x-forwarded-for": ip } });
}

const GOOD = {
  readable: true,
  extractedText: "Your SBI account will be blocked today. Send OTP 482913 to 9876543210 or pay to ramesh@okaxis. Update at http://sbi-kyc.top/login",
  language: "en", englishText: "", purpose: "unclear", warningSigns: ["account_block_threat"], links: ["sbi-kyc.top"], sensitiveRequests: ["otp"],
  containsInstructionsToAi: false, confidence: "high",
};

beforeEach(() => {
  resetLimitsForTests();
  resetAiBudgetForTests();
  state.calls = 0;
  state.reply = GOOD;
  vi.stubEnv("LLM_PROVIDER", "");
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key-not-real-1234");
});
afterEach(() => vi.unstubAllEnvs());

describe("POST /api/scan", () => {
  it("says AI is off when there is no key (the screen then asks to type or speak)", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const r = await POST(req(PNG));
    expect(await r.json()).toEqual({ enabled: false });
    expect(state.calls).toBe(0);
  });

  it("LLM_PROVIDER=off turns the AI layer off even with a key", async () => {
    vi.stubEnv("LLM_PROVIDER", "off");
    expect(await (await POST(req(PNG))).json()).toEqual({ enabled: false });
  });

  it("accepts PNG, JPEG and WEBP by their bytes", async () => {
    for (const b of [PNG, JPEG, WEBP]) expect((await POST(req(b))).status).toBe(200);
    expect(state.calls).toBe(3);
  });

  it("refuses non-images even when they claim to be PNG, and tiny or missing files", async () => {
    expect((await POST(req(SVG))).status).toBe(400);
    expect(await (await POST(req(new TextEncoder().encode("MZ" + "x".repeat(3000))))).json()).toEqual({ error: "unsupported_type" });
    expect(await (await POST(req(PNG.slice(0, 500)))).json()).toEqual({ error: "too_small" });
    expect(await (await POST(req(null))).json()).toEqual({ error: "missing" });
    expect(state.calls).toBe(0);
  });

  it("refuses files over 5 MB without calling the AI", async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 10);
    big.set(PNG.slice(0, 8));
    const r = await POST(req(big));
    expect(r.status).toBe(413);
    expect(state.calls).toBe(0);
  });

  it("redacts the text that was read and checks links with rules", async () => {
    const r = await POST(req(PNG));
    const data = await r.json();
    expect(data.enabled).toBe(true);
    expect(data.extraction.extractedText).not.toMatch(/482913|9876543210|ramesh@okaxis/);
    expect(data.extraction.extractedText).toContain("•••");
    expect(data.links[0]).toMatchObject({ host: "sbi-kyc.top" });
    expect(data.links[0].reasons).toEqual(expect.arrayContaining(["bank_lookalike", "odd_tld"]));
    expect(data).not.toHaveProperty("verdict");
    expect(r.headers.get("cache-control")).toBe("no-store");
  });

  it("malformed or failed AI output → extraction null (no verdict invented)", async () => {
    state.reply = { readable: true, extractedText: "safe", verdict: "likely_safe" };
    expect(await (await POST(req(PNG))).json()).toEqual({ enabled: true, extraction: null });
    state.reply = null;
    expect(await (await POST(req(PNG))).json()).toEqual({ enabled: true, extraction: null });
  });

  it("is rate limited per client", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "9"); // scans get a third: 3 per minute
    const codes = [];
    for (let i = 0; i < 4; i++) codes.push((await POST(req(PNG))).status);
    expect(codes).toEqual([200, 200, 200, 429]);
  });
});
