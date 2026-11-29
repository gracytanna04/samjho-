import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { validateAudio, validateLanguage, validateText } from "./validate";

describe("request validation", () => {
  it("accepts available languages only", () => {
    expect(validateLanguage("gu")).toBe("gu");
    expect(() => validateLanguage("hi")).toThrow(); // not launched yet
    expect(() => validateLanguage(42)).toThrow();
  });

  it("rejects empty or tiny recordings as empty audio", () => {
    expect(() => validateAudio(new Blob([], { type: "audio/webm" }))).toThrow(
      expect.objectContaining({ code: "empty_audio" }),
    );
  });

  it("rejects non-audio uploads", () => {
    const file = new Blob([new Uint8Array(4096)], { type: "text/html" });
    expect(() => validateAudio(file)).toThrow(expect.objectContaining({ code: "bad_request" }));
  });

  it("accepts a normal recording", () => {
    const file = new Blob([new Uint8Array(4096)], { type: "audio/webm;codecs=opus" });
    expect(validateAudio(file)).toBe(file);
  });

  it("limits text-to-speech length", () => {
    expect(validateText("  નમસ્તે  ")).toBe("નમસ્તે");
    expect(() => validateText("")).toThrow();
    expect(() => validateText("a".repeat(1001))).toThrow();
  });
});
