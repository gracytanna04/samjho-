import { describe, expect, it } from "vitest";
import { CONCEPT_SOURCES, SOURCES, STEP_SOURCES, stepSources } from "./sources";
import { CONCEPTS } from "./concepts";
import { STORIES } from "./stories";
import { SAFETY_STRINGS, type StepId } from "@/i18n/safety";
import { analyseSituation } from "@/engine/safety";
import { COMPANION_STRINGS } from "@/i18n/companion";

describe("every safety tip has a source", () => {
  it("every safety step shown by the safety check and RUKO has at least one source", () => {
    for (const lang of ["gu", "en"] as const) {
      for (const id of Object.keys(SAFETY_STRINGS[lang].steps) as StepId[]) {
        expect(STEP_SOURCES[id], `step ${id}`).toBeDefined();
        expect(STEP_SOURCES[id].length, `step ${id}`).toBeGreaterThan(0);
      }
    }
  });

  it("every lesson's safety notes have a source", () => {
    for (const c of CONCEPTS) expect(CONCEPT_SOURCES[c.id]?.length, c.id).toBeGreaterThan(0);
  });

  it("every Scam of the week story has a source", () => {
    for (const s of STORIES) expect(s.sources.length, s.id).toBeGreaterThan(0);
  });

  it("every safety check result carries sources for its steps", () => {
    const samples = [
      "Someone called from the bank and asked for my OTP",
      "I scanned a QR code to receive money",
      "I lost money, they took 5000 from my account",
      "Police on video call said digital arrest, send money",
      "હું બહાર જાઉં છું",
    ];
    for (const text of samples) {
      const r = analyseSituation(text, "en");
      expect(r.stepIds.length).toBe(r.safeSteps.length);
      expect(stepSources(r.stepIds).length, text).toBeGreaterThan(0);
    }
  });

  it("sources are official https pages or the 1930 helpline", () => {
    for (const s of Object.values(SOURCES)) {
      expect(s.url === "tel:1930" || /^https:\/\/[a-z0-9.-]+\.(gov\.in|org\.in)\/$/.test(s.url), s.url).toBe(true);
    }
  });

  it("never claims endorsement (only cites public guidance)", () => {
    for (const lang of ["gu", "en"] as const) {
      const c = COMPANION_STRINGS[lang];
      expect(c.sourcesNote.length).toBeGreaterThan(10);
      expect(c.aboutEndorse.length).toBeGreaterThan(10);
    }
    const en = JSON.stringify(COMPANION_STRINGS.en);
    expect(en).not.toMatch(/(?<!not )\b(approved|endorsed|certified|recommended) by (RBI|NPCI)/i);
    expect(COMPANION_STRINGS.en.aboutEndorse).toMatch(/not endorsed/i);
  });
});
