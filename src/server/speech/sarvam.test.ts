import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { SarvamSttProvider, SarvamTtsProvider, errorFromStatus, withRetry, TTS_CHUNK_CHARS } from "./sarvam";
import type { SarvamSettings } from "@/server/config";
import { SpeechError } from "@/lib/speechErrors";

const settings: SarvamSettings = {
  apiKey: "test-key-not-real-000000",
  apiBase: "https://api.sarvam.ai",
  sttModel: "saaras:v4",
  ttsModel: "bulbul:v4-flash",
  ttsFallbackModel: "bulbul:v3",
  keyterms: false,
  speakerOverrides: {},
  timeoutMs: 50,
};
const noSleep = async () => {};
const audio = new Blob([new Uint8Array(2048)], { type: "audio/webm" });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const tts = () => json({ audios: [Buffer.from("ID3fake").toString("base64")] });

describe("SarvamSttProvider", () => {
  it("sends audio with model, mode=transcribe, language and the key header", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: " OTP એટલે શું? ", language_code: "gu-IN" }));
    const r = await new SarvamSttProvider(settings, f, noSleep).transcribe(audio, "gu-IN");
    expect(r.transcript).toBe("OTP એટલે શું?");
    expect(r.languageCode).toBe("gu-IN");
    expect(r.languageProbability).toBeUndefined();
    expect(typeof r.ms).toBe("number");
    const [url, init] = f.mock.calls[0];
    expect(url).toBe("https://api.sarvam.ai/speech-to-text");
    expect(init.headers).toEqual({ "api-subscription-key": settings.apiKey });
    const form = init.body as FormData;
    expect(form.get("model")).toBe("saaras:v4");
    expect(form.get("mode")).toBe("transcribe");
    expect(form.get("language_code")).toBe("gu-IN");
    expect(form.get("keyterms")).toBeNull();
  });

  it("auto-detect returns the detected language and probability", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: "नमस्ते", language_code: "hi-IN", language_probability: 0.93 }));
    const r = await new SarvamSttProvider(settings, f, noSleep).transcribe(audio, "unknown");
    expect((f.mock.calls[0][1].body as FormData).get("language_code")).toBe("unknown");
    expect(r).toMatchObject({ languageCode: "hi-IN", languageProbability: 0.93 });
  });

  it("adds banking keyterms only when enabled (saaras:v4)", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: "ok" }));
    await new SarvamSttProvider({ ...settings, keyterms: true }, f, noSleep).transcribe(audio, "gu-IN");
    const terms = JSON.parse(String((f.mock.calls[0][1].body as FormData).get("keyterms")));
    expect(terms).toContain("OTP");
    expect(terms).toContain("cybercrime.gov.in");
    expect(terms.length).toBeLessThanOrEqual(50);
  });

  it("treats an empty transcript as no speech", async () => {
    const f = vi.fn().mockResolvedValue(json({ transcript: "" }));
    await expect(new SarvamSttProvider(settings, f, noSleep).transcribe(audio, "gu-IN")).rejects.toMatchObject({ code: "no_speech" });
  });

});

describe("SarvamTtsProvider", () => {
  it("uses bulbul:v4-flash with the Gujarati persona", async () => {
    const f = vi.fn().mockResolvedValue(tts());
    const r = await new SarvamTtsProvider(settings, f, noSleep).synthesize("નમસ્તે.", "gu");
    const body = JSON.parse(f.mock.calls[0][1].body);
    expect(body).toMatchObject({ model: "bulbul:v4-flash", speaker: "pooja_gu_conversational", language_code: "gu-IN" });
    expect(r.mime).toBe("audio/mpeg");
    expect(r.voice).toEqual({ model: "bulbul:v4-flash", speaker: "pooja_gu_conversational" });
  });

  it.each([["ml", "ml-IN", "kavya"], ["od", "od-IN", "shreya"]])("falls back to bulbul:v3 for %s", async (id, code, speaker) => {
    const f = vi.fn().mockResolvedValue(tts());
    await new SarvamTtsProvider(settings, f, noSleep).synthesize("Test.", id);
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ model: "bulbul:v3", language_code: code, speaker });
  });

  it("the voice service sets the speaking speed: normal, or slow when asked", async () => {
    const f = vi.fn().mockImplementation(async () => tts());
    const provider = new SarvamTtsProvider(settings, f, noSleep);
    await provider.synthesize("Test.", "en");
    await provider.synthesize("Test.", "en", { pace: "slow" });
    const [normal, slow] = f.mock.calls.map(([, init]) => JSON.parse(init.body).pace);
    expect(normal).toBeGreaterThan(slow);
    expect(normal).toBe(1); // what the voice service advises for conversation
  });

  it("redacts OTPs, PINs, card numbers and passwords BEFORE calling the provider", async () => {
    const f = vi.fn().mockResolvedValue(tts());
    const r = await new SarvamTtsProvider(settings, f, noSleep).synthesize("Your OTP is 482913, card 4111 1111 1111 1111, password Ram@1985. Call 1930.", "en");
    const sent = JSON.parse(f.mock.calls[0][1].body).text as string;
    expect(sent).not.toMatch(/482913|4111|Ram@1985/);
    expect(sent).toContain("1930");
    expect(r.redacted).toBe(true);
  });

  it("splits long text at sentence boundaries under the limit and joins the audio in order", async () => {
    const f = vi.fn().mockImplementation(async (_u: string, init: RequestInit) => {
      const text = JSON.parse(String(init.body)).text as string;
      return json({ audios: [Buffer.from(`[${text.length}]`).toString("base64")] });
    });
    const sentence = "આ એક લાંબું વાક્ય છે જે બેંક વિશે શીખવે છે. ";
    const r = await new SarvamTtsProvider(settings, f, noSleep).synthesize(sentence.repeat(40), "gu");
    expect(r.chunks).toBeGreaterThan(1);
    for (const [, init] of f.mock.calls) expect(JSON.parse(String(init.body)).text.length).toBeLessThanOrEqual(TTS_CHUNK_CHARS);
    const joined = Buffer.from(r.audio).toString();
    const sizes = f.mock.calls.map(([, init]) => `[${JSON.parse(String(init.body)).text.length}]`).join("");
    expect(joined).toBe(sizes);
  });

  it("sends dict_id when a pronunciation dictionary is configured", async () => {
    const f = vi.fn().mockResolvedValue(tts());
    await new SarvamTtsProvider({ ...settings, dictId: "p_1234abcd" }, f, noSleep).synthesize("OTP.", "gu");
    expect(JSON.parse(f.mock.calls[0][1].body).dict_id).toBe("p_1234abcd");
  });

  it("refuses languages with no Sarvam voice", async () => {
    await expect(new SarvamTtsProvider(settings, vi.fn(), noSleep).synthesize("x", "ur")).rejects.toMatchObject({ code: "bad_request" });
  });
});

describe("error mapping and retry", () => {
  it("maps provider statuses to our codes", () => {
    expect(errorFromStatus(401).code).toBe("auth");
    expect(errorFromStatus(403).code).toBe("auth");
    expect(errorFromStatus(429).code).toBe("rate_limited");
    expect(errorFromStatus(400).code).toBe("bad_request");
    expect(errorFromStatus(404).code).toBe("bad_request");
    expect(errorFromStatus(500).code).toBe("provider_error");
    expect(errorFromStatus(503).code).toBe("provider_error");
  });

  it("429: backs off and retries once", async () => {
    const sleep = vi.fn(async () => {});
    const f = vi.fn().mockResolvedValueOnce(json({}, 429)).mockResolvedValueOnce(json({ transcript: "ok" }));
    const r = await new SarvamSttProvider(settings, f, sleep).transcribe(audio, "gu-IN");
    expect(r.transcript).toBe("ok");
    expect(f).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(1000);
  });

  it("5xx: retries once, then gives up with provider_error", async () => {
    const f = vi.fn().mockResolvedValue(json({}, 503));
    await expect(new SarvamSttProvider(settings, f, noSleep).transcribe(audio, "gu-IN")).rejects.toMatchObject({ code: "provider_error" });
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("timeout: retries once, then times out", async () => {
    const f = vi.fn().mockImplementation((_u: string, init: RequestInit) => new Promise((_, rej) => init.signal?.addEventListener("abort", () => rej(Object.assign(new Error("x"), { name: "AbortError" })))));
    await expect(new SarvamSttProvider(settings, f, noSleep).transcribe(audio, "gu-IN")).rejects.toMatchObject({ code: "timeout" });
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("401/403: never retried", async () => {
    const f = vi.fn().mockResolvedValue(json({ error: { message: "Invalid key test-key-not-real" } }, 403));
    const err = await new SarvamTtsProvider(settings, f, noSleep).synthesize("x.", "gu").catch((e) => e);
    expect(err).toBeInstanceOf(SpeechError);
    expect(err.code).toBe("auth");
    expect(String(err.message)).not.toContain("test-key");
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("withRetry passes non-speech errors through", async () => {
    await expect(withRetry(async () => { throw new TypeError("boom"); }, noSleep)).rejects.toThrow("boom");
  });
});
