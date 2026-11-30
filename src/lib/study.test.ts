import { describe, expect, it } from "vitest";
import { comfortScore, emptyStudy, recordConsent, recordSus, studyCsv, STUDY_CSV_COLUMNS } from "./study";
import { getStudyStrings } from "@/i18n/study";

const now = new Date("2026-11-30T10:00:00Z");

describe("guided study: consent and smiley survey", () => {
  it("comfort score is 0 for all 😟, 100 for all 😀, 50 for all 😐", () => {
    expect(comfortScore([1, 1, 1, 1, 1])).toBe(0);
    expect(comfortScore([5, 5, 5, 5, 5])).toBe(100);
    expect(comfortScore([3, 3, 3, 3, 3])).toBe(50);
    expect(comfortScore([4, 5, 4, 5, 3])).toBe(80);
  });

  it("refuses incomplete or out-of-range answers", () => {
    expect(comfortScore([5, 5, 5])).toBeNull();
    expect(comfortScore([0, 5, 5, 5, 5])).toBeNull();
    expect(comfortScore([6, 5, 5, 5, 5])).toBeNull();
    expect(recordSus(emptyStudy(), [5, 5])).toEqual(emptyStudy());
  });

  it("consent keeps only the time and two yes/no answers, never a name", () => {
    const s = recordConsent({ ...emptyStudy(), participant: "P3" }, { quotes: true, nextDay: false }, now);
    expect(s.consent).toEqual({ at: now.toISOString(), quotes: true, nextDay: false });
    expect(Object.keys(s.consent!)).toEqual(["at", "quotes", "nextDay"]);
  });

  it("exports consent and survey rows with the same columns as every other row", () => {
    let s = recordConsent({ ...emptyStudy(), active: true, participant: "P3" }, { quotes: false, nextDay: true }, now);
    s = recordSus(s, [4, 5, 4, 5, 3]);
    const lines = studyCsv(s, now).trim().split("\n");
    expect(lines[0]).toBe(STUDY_CSV_COLUMNS.join(","));
    for (const l of lines) expect(l.split(",").length).toBe(STUDY_CSV_COLUMNS.length);
    expect(lines.find((l) => l.includes(",consent,"))).toMatch(/no_quotes next_day_ok/);
    const sus = lines.find((l) => l.includes(",sus,"))!.split(",");
    expect(sus[STUDY_CSV_COLUMNS.indexOf("sus_answers")]).toBe("4 5 4 5 3");
    expect(sus[STUDY_CSV_COLUMNS.indexOf("comfort_score")]).toBe("80");
  });

  it("has the consent and 5 survey questions in Gujarati, Hindi and English; others fall back to English", () => {
    for (const l of ["gu", "hi", "en"]) {
      const s = getStudyStrings(l);
      expect(s.questions).toHaveLength(5);
      expect(s.faces).toHaveLength(5);
      expect(s.consentLines.join(" ")).toMatch(/OTP/);
    }
    expect(getStudyStrings("ta")).toBe(getStudyStrings("en"));
  });
});
