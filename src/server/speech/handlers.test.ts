import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { handleStt, handleTts } from "./handlers";
import { resetServerConfigForTests } from "@/server/config";
import { resetLimitsForTests } from "./limits";
import { checkHealth, resetHealthCacheForTests } from "./health";

const KEY = "sk_test_" + "b".repeat(24); // fake
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function sttRequest(fields: Record<string, string | Blob>) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return new Request("http://local/api/stt", { method: "POST", body: form });
}
const ttsRequest = (body: unknown) => new Request("http://local/api/tts", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } });
const audio = () => new Blob([new Uint8Array(4096)], { type: "audio/webm" });

let logs: string[] = [];
beforeEach(() => {
  logs = [];
  for (const m of ["log", "info", "warn", "error"] as const) vi.spyOn(console, m).mockImplementation((...a) => void logs.push(a.join(" ")));
  vi.stubEnv("SARVAM_API_KEY", KEY);
  vi.stubEnv("VOICE_MODE", "");
  vi.stubEnv("RATE_LIMIT_PER_MINUTE", "");
  vi.stubEnv("SARVAM_DAILY_CHAR_BUDGET", "");
  resetServerConfigForTests();
  resetLimitsForTests();
  resetHealthCacheForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  resetServerConfigForTests();
  // The key must never be logged, not even partly.
  for (const l of logs) expect(l).not.toContain(KEY.slice(0, 12));
});

describe("POST /api/stt", () => {
  it("returns transcript, languageCode, ms — redacted — and never the raw secret", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: "મારો OTP 482913 છે", language_code: "gu-IN" }));
    const res = await handleStt(sttRequest({ audio: audio(), language: "gu" }), f);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ transcript: "મારો OTP ••• છે", languageCode: "gu-IN", redacted: true });
    expect(typeof body.ms).toBe("number");
    expect((f.mock.calls[0][1].body as FormData).get("language_code")).toBe("gu-IN");
  });

  it("supports language=unknown (auto-detect) and returns the probability", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: "hello", language_code: "en-IN", language_probability: 0.8 }));
    const body = await (await handleStt(sttRequest({ audio: audio(), language: "unknown" }), f)).json();
    expect(body).toMatchObject({ languageCode: "en-IN", languageProbability: 0.8 });
  });

  it("rejects clips longer than 30 s", async () => {
    const res = await handleStt(sttRequest({ audio: audio(), language: "gu", durationMs: "45000" }), vi.fn());
    expect(res.status).toBe(413);
    expect((await res.json()).error).toBe("too_long");
  });

  it("maps 401/403 to auth, with no provider text and no key in the body", async () => {
    const f = vi.fn().mockResolvedValue(json({ error: `bad key ${KEY}` }, 401));
    const res = await handleStt(sttRequest({ audio: audio(), language: "gu" }), f);
    const text = await res.text();
    expect(JSON.parse(text).error).toBe("auth");
    expect(text).not.toContain(KEY.slice(0, 12));
    expect(text).not.toContain("bad key");
  });

  it("demo mode (no key) answers no_key so the app falls back to text", async () => {
    vi.stubEnv("SARVAM_API_KEY", "");
    resetServerConfigForTests();
    const f = vi.fn();
    const res = await handleStt(sttRequest({ audio: audio(), language: "gu" }), f);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("no_key");
    expect(f).not.toHaveBeenCalled();
  });

  it("rate-limits per IP", async () => {
    vi.stubEnv("RATE_LIMIT_PER_MINUTE", "2");
    resetServerConfigForTests();
    const f = vi.fn().mockImplementation(async () => json({ transcript: "ok" }));
    const codes = [];
    for (let i = 0; i < 3; i++) codes.push((await handleStt(sttRequest({ audio: audio(), language: "gu" }), f)).status);
    expect(codes).toEqual([200, 200, 429]);
  });

  it("logs only counts and timings, never the transcript", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: "secret-ish words here" }));
    await handleStt(sttRequest({ audio: audio(), language: "gu" }), f);
    expect(logs.join("\n")).not.toContain("secret-ish");
  });
});

describe("POST /api/tts", () => {
  it("returns audio and timing headers; redacts before the provider call", async () => {
    const f = vi.fn().mockResolvedValue(json({ audios: [Buffer.from("ID3").toString("base64")] }));
    const res = await handleTts(ttsRequest({ text: "OTP 123456 કોઈને ન આપો.", languageCode: "gu" }), f);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("audio/mpeg");
    expect(res.headers.get("x-redacted")).toBe("1");
    expect(Number(res.headers.get("x-tts-ms"))).toBeGreaterThanOrEqual(0);
    expect(JSON.parse(f.mock.calls[0][1].body).text).not.toContain("123456");
  });

  it("accepts a Sarvam code and a speaker, and uses v3 for Odia and Malayalam (no v4-flash voice)", async () => {
    const f = vi.fn().mockResolvedValue(json({ audios: [Buffer.from("x").toString("base64")] }));
    await handleTts(ttsRequest({ text: "ନମସ୍କାର।", languageCode: "od-IN" }), f);
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ model: "bulbul:v3", speaker: "shreya" });
    await handleTts(ttsRequest({ text: "നമസ്കാരം.", languageCode: "ml-IN" }), f);
    expect(JSON.parse(f.mock.calls[1][1].body)).toMatchObject({ model: "bulbul:v3", speaker: "kavya" });
  });

  it("an English safety line in a preview language is read with the English/Hindi voice", async () => {
    const f = vi.fn().mockResolvedValue(json({ audios: [Buffer.from("x").toString("base64")] }));
    await handleTts(ttsRequest({ text: "Call 1930 / 1930 पर कॉल करें", languageCode: "ta-IN" }), f);
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ language_code: "hi-IN" });
  });

  it("stops at the daily character budget", async () => {
    vi.stubEnv("SARVAM_DAILY_CHAR_BUDGET", "10");
    resetServerConfigForTests();
    const res = await handleTts(ttsRequest({ text: "This is longer than ten.", languageCode: "en" }), vi.fn());
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("budget_exhausted");
  });

  it("5xx twice → provider_error (the app then shows text)", async () => {
    const f = vi.fn().mockResolvedValue(json({}, 500));
    const res = await handleTts(ttsRequest({ text: "Hi.", languageCode: "en" }), f);
    expect((await res.json()).error).toBe("provider_error");
    expect(f).toHaveBeenCalledTimes(2);
  });
});

describe("health check", () => {
  it("reports keyPresent/mode/sttOk/ttsOk without the key", async () => {
    const f = vi.fn().mockImplementation(async (url: string) =>
      url.endsWith("/text-to-speech") ? json({ audios: [Buffer.from("x".repeat(2000)).toString("base64")] }) : json({ transcript: "નમસ્તે" }),
    );
    const h = await checkHealth(f);
    expect(h).toMatchObject({ keyPresent: true, mode: "live", sttOk: true, ttsOk: true });
    expect(JSON.stringify(h)).not.toContain(KEY.slice(0, 12));
  });

  it("demo mode makes no provider call", async () => {
    vi.stubEnv("SARVAM_API_KEY", "");
    resetServerConfigForTests();
    const f = vi.fn();
    expect(await checkHealth(f)).toMatchObject({ keyPresent: false, mode: "demo", sttOk: false, ttsOk: false });
    expect(f).not.toHaveBeenCalled();
  });
});
