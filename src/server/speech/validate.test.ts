import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { validateAudio, validateLanguage, validateSpeaker, validateSttLanguage, validateText, validateTtsLanguage, wavSeconds } from "./validate";

function wav(seconds: number, rate = 16000): Uint8Array {
  const data = Math.round(seconds * rate * 2);
  const b = new Uint8Array(44 + data);
  const v = new DataView(b.buffer);
  const w = (o: number, s: string) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + data, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, "data"); v.setUint32(40, data, true);
  return b;
}

describe("request validation", () => {
  it("UI languages: only those with content", () => {
    expect(validateLanguage("gu")).toBe("gu");
    expect(validateLanguage("hi")).toBe("hi"); // machine-translated draft
    expect(() => validateLanguage("xx")).toThrow();
    expect(() => validateLanguage(42)).toThrow();
  });

  it("STT language: id, Sarvam code or unknown", () => {
    expect(validateSttLanguage("gu")).toBe("gu-IN");
    expect(validateSttLanguage("od")).toBe("od-IN");
    expect(validateSttLanguage("ur-IN")).toBe("ur-IN"); // listen-only language
    expect(validateSttLanguage("unknown")).toBe("unknown");
    expect(validateSttLanguage(null)).toBe("unknown");
    expect(() => validateSttLanguage("xx-YY")).toThrow();
  });

  it("TTS language: only languages with a Sarvam voice", () => {
    expect(validateTtsLanguage("gu")).toBe("gu");
    expect(validateTtsLanguage("ml-IN")).toBe("ml");
    expect(() => validateTtsLanguage("ur")).toThrow();
  });

  it("speaker names are plain ids", () => {
    expect(validateSpeaker("pooja_gu_conversational")).toBe("pooja_gu_conversational");
    expect(validateSpeaker(undefined)).toBeUndefined();
    expect(() => validateSpeaker("../etc")).toThrow();
  });

  it("rejects empty or tiny recordings as empty audio", async () => {
    await expect(validateAudio(new Blob([], { type: "audio/webm" }))).rejects.toMatchObject({ code: "empty_audio" });
  });

  it("rejects non-audio uploads", async () => {
    await expect(validateAudio(new Blob([new Uint8Array(4096)], { type: "text/html" }))).rejects.toMatchObject({ code: "bad_request" });
  });

  it("rejects audio over the byte limit or over 30 s", async () => {
    await expect(validateAudio(new Blob([new Uint8Array(3 * 1024 * 1024 + 1)], { type: "audio/webm" }))).rejects.toMatchObject({ code: "too_long" });
    await expect(validateAudio(new Blob([wav(31) as BlobPart], { type: "audio/wav" }))).rejects.toMatchObject({ code: "too_long" });
    await expect(validateAudio(new Blob([new Uint8Array(4096)], { type: "audio/webm" }), "31000")).rejects.toMatchObject({ code: "too_long" });
  });

  it("accepts a normal recording", async () => {
    const file = new Blob([new Uint8Array(4096)], { type: "audio/webm;codecs=opus" });
    expect(await validateAudio(file)).toBe(file);
    const w = new Blob([wav(5) as BlobPart], { type: "audio/wav" });
    expect(await validateAudio(w, "5000")).toBe(w);
  });

  it("reads WAV duration from the header", () => {
    expect(wavSeconds(wav(2))).toBeCloseTo(2, 2);
    expect(wavSeconds(new Uint8Array(100))).toBeNull();
  });

  it("limits text-to-speech length to Sarvam's 2,500 characters", () => {
    expect(validateText("  નમસ્તે  ")).toBe("નમસ્તે");
    expect(() => validateText("")).toThrow();
    expect(() => validateText("a".repeat(2501))).toThrow();
  });
});

import { voiceLanguageFor } from "./validate";
describe("voiceLanguageFor (unlocked safety lines in preview languages)", () => {
  it("keeps the language when the text is in its script", () => {
    expect(voiceLanguageFor("த உங்கள் OTP", "ta")).toBe("ta");
    expect(voiceLanguageFor("Hello", "gu")).toBe("gu");
  });
  it("reads an English + Hindi fallback with the Hindi voice, plain English with the English voice", () => {
    expect(voiceLanguageFor("Call 1930 / 1930 पर कॉल करें", "ta")).toBe("hi");
    expect(voiceLanguageFor("Call 1930", "ml")).toBe("en");
  });
});

describe("spokenText", () => {
  it("drops the bracketed Gujarati spelling so the voice says the word once", async () => {
    const { spokenText } = await import("./validate");
    expect(spokenText("તમારો OTP (ઓટીપી), UPI PIN (યુપીઆઈ પિન) કે CVV (સીવીવી) ન આપો")).toBe("તમારો OTP, UPI PIN કે CVV ન આપો");
    expect(spokenText("Call 1930 (free)")).toBe("Call 1930 (free)");
  });
});
