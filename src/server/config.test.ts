import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { parseServerConfig } from "./config";

const KEY = "sk_test_" + "a".repeat(24); // fake, shaped like a real key

describe("server config", () => {
  it("is demo mode with a clear message when the key is missing", () => {
    const c = parseServerConfig({});
    expect(c.voiceMode).toBe("demo");
    expect(c.sarvam).toBeNull();
    expect(c.problems).toContain("SARVAM_API_KEY is missing — add it to .env.local (voice runs in demo mode until then).");
  });

  it("treats the example placeholder as no key", () => {
    const c = parseServerConfig({ SARVAM_API_KEY: "your-sarvam-api-key-here" });
    expect(c.voiceMode).toBe("demo");
    expect(c.problems.join(" ")).toMatch(/placeholder/);
  });

  it("goes live with a real-looking key and uses the documented defaults", () => {
    const c = parseServerConfig({ SARVAM_API_KEY: KEY });
    expect(c.voiceMode).toBe("live");
    expect(c.sarvam).toMatchObject({ sttModel: "saaras:v4", ttsModel: "bulbul:v4-flash", ttsFallbackModel: "bulbul:v3", apiBase: "https://api.sarvam.ai", timeoutMs: 8000, keyterms: false });
    expect(c.sttProvider).toBe("sarvam");
    expect(c.problems).toEqual([]);
  });

  it("STT_PROVIDER=groq needs its own key, and says so when it is missing", () => {
    const on = parseServerConfig({ SARVAM_API_KEY: KEY, STT_PROVIDER: "groq", GROQ_API_KEY: "gsk-test-not-real-0123" });
    expect(on).toMatchObject({ sttProvider: "groq", groqStt: { model: "whisper-large-v3", apiBase: "https://api.groq.com/openai/v1" } });
    const off = parseServerConfig({ SARVAM_API_KEY: KEY, STT_PROVIDER: "groq" });
    expect(off).toMatchObject({ sttProvider: "sarvam", groqStt: null });
    expect(off.problems.some((p) => p.includes("GROQ_API_KEY"))).toBe(true);
    // Adding the key alone (for the AI) must not send voices anywhere new.
    expect(parseServerConfig({ SARVAM_API_KEY: KEY, GROQ_API_KEY: "gsk-test-not-real-0123" }).groqStt).toBeNull();
  });

  it("VOICE_MODE=demo forces demo even with a key", () => {
    expect(parseServerConfig({ SARVAM_API_KEY: KEY, VOICE_MODE: "demo" }).voiceMode).toBe("demo");
  });

  it("VOICE_MODE=live without a key falls back to demo and says why", () => {
    const c = parseServerConfig({ VOICE_MODE: "live" });
    expect(c.voiceMode).toBe("demo");
    expect(c.problems.some((p) => p.includes("VOICE_MODE=live"))).toBe(true);
  });

  it("an invalid optional setting falls back to its default and names only the variable", () => {
    const c = parseServerConfig({ SARVAM_API_KEY: KEY, SARVAM_TTS_MODEL: "bulbul:v9", SARVAM_TTS_DICT_ID: "nope" });
    expect(c.sarvam?.ttsModel).toBe("bulbul:v4-flash");
    expect(c.sarvam?.dictId).toBeUndefined();
    expect(c.problems.some((p) => p.startsWith("SARVAM_TTS_MODEL is invalid"))).toBe(true);
    expect(c.problems.some((p) => p.startsWith("SARVAM_TTS_DICT_ID is invalid"))).toBe(true);
  });

  it("never puts the key in a problem message", () => {
    const bad = "short key";
    const c = parseServerConfig({ SARVAM_API_KEY: bad, SARVAM_STT_MODEL: KEY });
    for (const p of c.problems) {
      expect(p).not.toContain(bad);
      expect(p).not.toContain(KEY);
    }
  });

  it("reads budgets and speaker overrides", () => {
    const c = parseServerConfig({ SARVAM_API_KEY: KEY, SARVAM_DAILY_CHAR_BUDGET: "5000", RATE_LIMIT_PER_MINUTE: "5", SARVAM_TTS_SPEAKER_GU: "pooja_gu_customer" });
    expect(c.limits).toMatchObject({ dailyChars: 5000, perMinute: 5 });
    expect(c.sarvam?.speakerOverrides).toEqual({ gu: "pooja_gu_customer" });
  });
});
