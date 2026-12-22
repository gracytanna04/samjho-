// A stand-in answers for Groq and Sarvam: this checks the wiring, not how well Whisper hears Gujarati.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { parseServerConfig } from "@/server/config";
import { createSttProvider } from "./groqStt";

const sarvamOnly = parseServerConfig({ SARVAM_API_KEY: "sk_test_" + "a".repeat(24) });
const config = parseServerConfig({ SARVAM_API_KEY: "sk_test_" + "a".repeat(24), GROQ_API_KEY: "gsk-test-not-real-0123", STT_PROVIDER: "groq" });
const audio = new Blob([new Uint8Array(2000)], { type: "audio/webm;codecs=opus" });
const good = { avg_logprob: -0.2, no_speech_prob: 0.01, compression_ratio: 1.2 };

/** Groq gives `groq`; Sarvam always hears "backup". */
function services(groq: () => Response | Promise<Response>) {
  return vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async (url) => (url.includes("groq.com") ? groq() : Response.json({ transcript: "backup", language_code: "gu-IN" })));
}
const hear = (f: ReturnType<typeof services>, lang = "gu-IN") => createSttProvider(config, f as unknown as typeof fetch).transcribe(audio, lang);

describe("Whisper on Groq", () => {
  it("is used only when it is switched on", () => {
    expect(createSttProvider(sarvamOnly).name).toBe("sarvam");
    expect(createSttProvider(config).name).toBe("groq");
  });
  it("sends the recording with the language, and returns the words", async () => {
    const f = services(() => Response.json({ text: " હા ", segments: [good] }));
    expect(await hear(f)).toMatchObject({ transcript: "હા", languageCode: "gu-IN" });
    const form = f.mock.calls[0][1].body as FormData;
    expect([form.get("model"), form.get("language"), form.get("temperature")]).toEqual(["whisper-large-v3", "gu", "0"]);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it.each<[string, () => Response | Promise<Response>]>([
    ["over the daily limit", () => new Response("{}", { status: 429 })],
    ["a wrong key", () => new Response("{}", { status: 401 })],
    ["down", () => Promise.reject(new TypeError("fetch failed"))],
    ["repeating itself", () => Response.json({ text: "હા હા હા હા હા હા", segments: [{ ...good, compression_ratio: 3 }] })],
  ])("%s: Sarvam answers instead", async (_name, groq) => {
    expect((await hear(services(groq))).transcript).toBe("backup");
  });
  it("words invented from silence are not taken as an answer", async () => {
    const f = services(() => Response.json({ text: "Thank you.", segments: [{ avg_logprob: -1.4, no_speech_prob: 0.9, compression_ratio: 1 }] }));
    await expect(hear(f)).rejects.toMatchObject({ code: "no_speech" });
  });
  it("Odia goes straight to Sarvam", async () => {
    const f = services(() => Response.json({ text: "x" }));
    expect((await hear(f, "od-IN")).transcript).toBe("backup");
    expect(f).toHaveBeenCalledTimes(1);
  });
});
