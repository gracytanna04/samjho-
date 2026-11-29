import { describe, expect, it } from "vitest";
import { availableLanguages, LANGUAGES, plannedLanguages } from "./languages";
import { getUiStrings } from "./ui";
import { getLearningStrings } from "./learning";
import { PACKS } from "@/content/packs";

describe("language rollout", () => {
  it("only offers languages whose content is ready", () => {
    expect(availableLanguages().map((l) => l.code)).toEqual(["gu", "en"]);
  });

  it("keeps planned languages hidden even though speech supports them", () => {
    const planned = plannedLanguages();
    expect(planned.map((l) => l.code)).toEqual(["hi", "mr", "bn", "ta", "te", "kn", "pa", "ml", "or"]);
    expect(planned.every((l) => l.sttSupported && !l.contentReady)).toBe(true);
  });

  it("every available language has UI strings and all five content packs", () => {
    for (const lang of availableLanguages()) {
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
