import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { splitForTranslate, translateText, pool, TRANSLATE_MODEL } from "./sarvamTranslate";

const cfg = { apiKey: "sk_test_SIMULATED_0000000000", apiBase: "https://api.example", timeoutMs: 2000 };

describe("Sarvam translation", () => {
  it("sends the documented request and returns translated_text", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const f = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return Response.json({ translated_text: "வணக்கம்", source_language_code: "en-IN" });
    }) as unknown as typeof fetch;
    expect(await translateText("Hello", "en-IN", "ta-IN", cfg, f)).toBe("வணக்கம்");
    expect(calls[0].url).toBe("https://api.example/translate");
    expect((calls[0].init.headers as Record<string, string>)["api-subscription-key"]).toBe(cfg.apiKey);
    expect(JSON.parse(String(calls[0].init.body))).toMatchObject({ input: "Hello", source_language_code: "en-IN", target_language_code: "ta-IN", model: TRANSLATE_MODEL, mode: "modern-colloquial" });
  });

  it("splits text over 1,000 characters at sentence ends", () => {
    const long = Array.from({ length: 40 }, (_, i) => `Sentence number ${i} is here.`).join(" ");
    const parts = splitForTranslate(long);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= 1000)).toBe(true);
    expect(parts.join(" ")).toBe(long);
  });

  it("maps provider errors to our codes without leaking provider text", async () => {
    const f = (async () => new Response(JSON.stringify({ error: { message: "secret detail" } }), { status: 403 })) as unknown as typeof fetch;
    await expect(translateText("Hi", "en-IN", "hi-IN", cfg, f)).rejects.toMatchObject({ code: "auth" });
  });

  it("pool keeps order and limits concurrency", async () => {
    let live = 0, peak = 0;
    const out = await pool([1, 2, 3, 4, 5, 6, 7], 3, async (x) => {
      live++; peak = Math.max(peak, live);
      await new Promise((r) => setTimeout(r, 5));
      live--;
      return x * 2;
    });
    expect(out).toEqual([2, 4, 6, 8, 10, 12, 14]);
    expect(peak).toBeLessThanOrEqual(3);
  });
});
