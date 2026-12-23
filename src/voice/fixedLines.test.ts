import { describe, expect, it } from "vitest";
import { audioKey, fixedChunks, hashKey, isFixedChunk, pregenerateChunks } from "./fixedLines";
import { getPack } from "@/content/packs";
import { splitIntoChunks } from "./chunk";

describe("fixed lines for the audio cache", () => {
  it("hash is stable and 8 hex chars", () => {
    expect(hashKey("abc")).toBe(hashKey("abc"));
    expect(hashKey("abc")).toMatch(/^[0-9a-f]{8}$/);
    expect(hashKey("abc")).not.toBe(hashKey("abd"));
  });
  it("key changes with the voice", () => {
    expect(audioKey("bulbul:v4-flash/pooja", "gu", "x")).not.toBe(audioKey("bulbul:v4-flash/bhavik", "gu", "x"));
  });
  it("key changes with the speaking speed", () => {
    expect(audioKey("v", "gu", "x", "slow")).not.toBe(audioKey("v", "gu", "x", "normal"));
  });
  it("lesson lines are fixed in both languages", () => {
    for (const lang of ["gu", "en"] as const) {
      const p = getPack("otp", lang);
      for (const c of splitIntoChunks(p.simple)) expect(isFixedChunk(lang, c)).toBe(true);
      expect(pregenerateChunks(lang).length).toBeGreaterThan(20);
    }
  });
  it("user-derived text is never cacheable", () => {
    expect(isFixedChunk("gu", "મારા મિત્રએ મને ફોન કર્યો અને પૈસા માંગ્યા.")).toBe(false);
    expect(isFixedChunk("en", "You said a caller asked for your OTP. Is that right?")).toBe(false);
    expect(isFixedChunk("hi", getPack("otp", "gu").simple)).toBe(false);
  });
  it("combination set includes intro + lesson line chunks", () => {
    expect(fixedChunks("en").size).toBeGreaterThan(pregenerateChunks("en").length);
  });
});

describe("safety result audio is cacheable", () => {
  it("every chunk of a spoken safety result is a fixed line (gu and en)", async () => {
    const { spokenParts } = await import("@/components/screens/CheckScreen");
    const { analyseSituation } = await import("@/engine/safety");
    const { SAFETY_STRINGS } = await import("@/i18n/safety");
    const { SCAN_STRINGS } = await import("@/i18n/scan");
    for (const lang of ["en", "gu"] as const) {
      for (const text of ["A man from SBI asked me to read out the OTP I just got.", "My EMI was deducted on time.", "Someone called me."]) {
        const r = analyseSituation(text, lang);
        const parts = spokenParts(r, SAFETY_STRINGS[lang], SCAN_STRINGS[lang].spokenStop);
        for (const p of parts) for (const c of splitIntoChunks(p)) expect(isFixedChunk(lang, c), c).toBe(true);
      }
    }
  });
});
