import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { SarvamSpeechInput, SarvamSpeechOutput, errorFromStatus } from "./sarvam";
import type { SarvamConfig } from "./config";
import { SpeechError } from "@/lib/speechErrors";

const config: SarvamConfig = {
  apiKey: "test-key",
  sttModel: "saaras:v4",
  ttsModel: "bulbul:v4-flash",
  speakers: { gu: "pooja_gu_conversational", en: "sanchita_en_companion" },
  timeoutMs: 50,
};

const audio = new Blob([new Uint8Array(2048)], { type: "audio/webm" });

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

describe("SarvamSpeechInput", () => {
  it("sends Gujarati audio with the right model, language and key", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ transcript: " OTP એટલે શું? " }));
    const result = await new SarvamSpeechInput(config, fetchMock).transcribe(audio, "gu");

    expect(result).toEqual({ text: "OTP એટલે શું?", language: "gu" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.sarvam.ai/speech-to-text");
    expect(init.headers).toEqual({ "api-subscription-key": "test-key" });
    const form = init.body as FormData;
    expect(form.get("model")).toBe("saaras:v4");
    expect(form.get("language_code")).toBe("gu-IN");
    expect(form.get("mode")).toBe("transcribe");
    expect(form.get("file")).toBeInstanceOf(Blob);
  });

  it("treats an empty transcript as no speech", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ transcript: "" }));
    await expect(new SarvamSpeechInput(config, fetchMock).transcribe(audio, "gu")).rejects.toMatchObject({
      code: "no_speech",
    });
  });

  it("maps a 403 to an auth error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ error: { message: "bad key" } }, 403));
    await expect(new SarvamSpeechInput(config, fetchMock).transcribe(audio, "gu")).rejects.toMatchObject({
      code: "auth",
    });
  });

  it("times out slow requests", async () => {
    const fetchMock = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener("abort", () =>
            reject(Object.assign(new Error("aborted"), { name: "AbortError" })),
          );
        }),
    );
    await expect(
      new SarvamSpeechInput(config, fetchMock as unknown as typeof fetch).transcribe(audio, "gu"),
    ).rejects.toMatchObject({ code: "timeout" });
  });

  it("reports network failures", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    await expect(new SarvamSpeechInput(config, fetchMock).transcribe(audio, "gu")).rejects.toMatchObject({
      code: "network",
    });
  });
});

describe("SarvamSpeechOutput", () => {
  it("requests Gujarati speech from bulbul:v4-flash and decodes the audio", async () => {
    const fake = Buffer.from("fake-mp3-bytes").toString("base64");
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ request_id: "r1", audios: [fake] }));
    const blob = await new SarvamSpeechOutput(config, fetchMock).speak("નમસ્તે", "gu");

    expect(blob.type).toBe("audio/mpeg");
    expect(Buffer.from(await blob.arrayBuffer()).toString()).toBe("fake-mp3-bytes");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.sarvam.ai/text-to-speech");
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      text: "નમસ્તે",
      language_code: "gu-IN",
      model: "bulbul:v4-flash",
      speaker: "pooja_gu_conversational",
    });
  });

  it("fails clearly when no audio comes back", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ audios: [] }));
    await expect(new SarvamSpeechOutput(config, fetchMock).speak("નમસ્તે", "gu")).rejects.toMatchObject({
      code: "provider_error",
    });
  });
});

describe("errorFromStatus", () => {
  it.each([
    [401, "auth"],
    [403, "auth"],
    [429, "rate_limited"],
    [400, "bad_request"],
    [500, "provider_error"],
    [503, "provider_error"],
  ])("%i → %s", (status, code) => {
    const err = errorFromStatus(status);
    expect(err).toBeInstanceOf(SpeechError);
    expect(err.code).toBe(code);
  });
});
