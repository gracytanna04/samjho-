import { describe, expect, it } from "vitest";
import { personalLine } from "./personal";
import { CONCEPTS } from "./concepts";

describe("lessons through your people", () => {
  const raju = { name: "Raju", relation: "grandson" as const };
  it("has a line for every lesson, in English and Gujarati", () => {
    for (const c of CONCEPTS) {
      for (const lang of ["en", "gu"]) {
        const withName = personalLine(c.id, lang, raju);
        expect(withName, `${c.id} ${lang}`).toContain("Raju");
        expect(personalLine(c.id, lang, null), `${c.id} ${lang}`).not.toContain("Raju");
      }
    }
  });
  it("the spoken version never carries the name", () => {
    expect(personalLine("otp", "en", null)).toContain("someone you trust");
    expect(personalLine("otp", "gu", null)).toContain("વિશ્વાસુ");
  });
  it("never tells anyone to share a code, PIN or CVV", () => {
    for (const c of CONCEPTS) {
      const line = personalLine(c.id, "en", raju).toLowerCase();
      expect(line).not.toMatch(/\b(tell|give|share) (them|it) (your|the) (otp|pin|cvv)\b/);
    }
  });
});
