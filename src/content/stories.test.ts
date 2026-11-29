import { describe, expect, it } from "vitest";
import { parseYesNo, STORIES, storyOfTheWeek } from "./stories";

describe("Scam of the week pack", () => {
  it("has seasonal stories for Diwali, Navratri, tax refunds and electricity bills", () => {
    const ids = STORIES.map((s) => s.id);
    for (const id of ["diwali-offer", "navratri-tickets", "tax-refund-sms", "electricity-cutoff"]) expect(ids).toContain(id);
  });

  it("every story is complete in Gujarati and English, short enough for a minute", () => {
    for (const s of STORIES) {
      for (const lang of ["gu", "en"] as const) {
        const t = s.text[lang];
        for (const [k, v] of Object.entries(t)) expect(v.trim().length, `${s.id}.${lang}.${k}`).toBeGreaterThan(5);
        // ~150 words a minute; story + question must be well under that.
        expect(`${t.story} ${t.question}`.split(/\s+/).length, s.id).toBeLessThan(90);
      }
      expect(["yes", "no"]).toContain(s.answer);
      expect(s.reviewStatus).toBe("draft"); // until a native speaker reviews it
    }
  });

  it("never blames the listener in wrong-answer feedback", () => {
    for (const s of STORIES) {
      expect(s.text.en.wrongFeedback).not.toMatch(/\b(stupid|careless|you almost got scammed|wrong!|fool)/i);
    }
  });

  it("never asks the user to share a secret", () => {
    for (const s of STORIES) {
      expect(s.text.en.safeAction).not.toMatch(/(?<!(never|don't|not) )\b(share|tell|give|enter) (your )?(otp|pin|cvv|password)\b/i);
    }
  });

  it("puts in-season stories first and rotates weekly", () => {
    expect(storyOfTheWeek(new Date("2026-11-03T10:00:00"))!.months).toContain(11);
    expect(storyOfTheWeek(new Date("2026-08-10T10:00:00"))!.id).toBe("tax-refund-sms");
    expect(storyOfTheWeek(new Date("2026-02-10T10:00:00"))!.months).toEqual([]);
  });

  it("skips finished stories and returns null when all are done", () => {
    const nov = new Date("2026-11-03T10:00:00");
    const first = storyOfTheWeek(nov)!;
    expect(storyOfTheWeek(nov, [first.id])!.id).not.toBe(first.id);
    expect(storyOfTheWeek(nov, STORIES.map((s) => s.id))).toBeNull();
  });
});

describe("yes/no from speech", () => {
  it.each([
    ["હા", "yes"],
    ["ના, ન આપવો જોઈએ", "no"],
    ["no she should not", "no"],
    ["Yes", "yes"],
    ["haan", "yes"],
    ["nahi", "no"],
    ["hmm maybe", null],
  ])("%s → %s", (input, expected) => {
    expect(parseYesNo(input)).toBe(expected);
  });
});
