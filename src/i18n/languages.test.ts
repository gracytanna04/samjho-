import { describe, expect, it } from "vitest";
import { availableLanguages, LANGUAGES, plannedLanguages } from "./languages";
import { getUiStrings } from "./ui";
import { getLearningStrings } from "./learning";
import { PACKS } from "@/content/packs";

describe("language rollout", () => {
  it("offers Gujarati and English as written languages, and 9 machine-translated drafts", () => {
    expect(availableLanguages().map((l) => l.code)).toEqual(["gu", "en", "hi", "mr", "bn", "ta", "te", "kn", "pa", "ml", "od"]);
    expect(availableLanguages().filter((l) => l.machine).map((l) => l.code)).toEqual(["hi", "mr", "bn", "ta", "te", "kn", "pa", "ml", "od"]);
    expect(plannedLanguages()).toEqual([]);
  });

  it("no machine-translated language is ever marked reviewed, and each has a Sarvam voice", () => {
    for (const l of availableLanguages().filter((x) => x.machine)) {
      expect(l.nativeReviewed).toBe(false);
      expect(l.ttsSupported && l.sttSupported).toBe(true);
    }
  });

  it("every written language has UI strings and all content packs", () => {
    for (const lang of availableLanguages().filter((l) => !l.machine)) {
      expect(getUiStrings(lang.code).appName).toBeTruthy();
      expect(getLearningStrings(lang.code).level1).toBeTruthy();
      for (const pack of Object.values(PACKS)) {
        expect(pack[lang.code as "gu" | "en"]).toBeDefined();
      }
    }
  });

  it("has a unique speech code per language", () => {
    expect(new Set(LANGUAGES.map((l) => l.speechCode)).size).toBe(LANGUAGES.length);
  });
});
