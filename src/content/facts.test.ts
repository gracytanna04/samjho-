import { describe, expect, it } from "vitest";
import { allFacts, answerFromFacts, MAX_ANSWER_FACTS, validFactIds } from "./facts";

describe("answers made only of lesson sentences", () => {
  it("has the same ids in English and Gujarati, and no empty sentence", () => {
    const en = allFacts("en"), gu = allFacts("gu");
    expect(gu.map((f) => f.id)).toEqual(en.map((f) => f.id));
    expect(new Set(en.map((f) => f.id)).size).toBe(en.length);
    expect([...en, ...gu].every((f) => f.text.trim().length > 5)).toBe(true);
  });
  it("drops ids that do not exist, repeats and anything over the limit", () => {
    expect(validFactIds(["otp.fact.0", "otp.fact.0", "made.up", "step.report"])).toEqual(["otp.fact.0", "step.report"]);
    expect(validFactIds(allFacts("en").map((f) => f.id))).toHaveLength(MAX_ANSWER_FACTS);
    expect(validFactIds("otp.fact.0")).toBeNull();
    expect(validFactIds([1])).toBeNull();
  });
  it("answers in the person's language with sources, or not at all", () => {
    const en = answerFromFacts(["otp.fact.0"], "en")!;
    const gu = answerFromFacts(["otp.fact.0"], "gu")!;
    expect(en.text).toBe(allFacts("en").find((f) => f.id === "otp.fact.0")!.text);
    expect(gu.text).toMatch(/[\u0A80-\u0AFF]/);
    expect(gu.sources.length).toBeGreaterThan(0);
    expect(answerFromFacts([], "en")).toBeNull();
    expect(answerFromFacts(["nope"], "en")).toBeNull();
  });
});
