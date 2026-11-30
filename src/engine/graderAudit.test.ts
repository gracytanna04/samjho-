// Regression tests from the 30 Nov 2026 jury audit (P0 task 4): teach-back must never pass a dangerous belief.
// Written before the fix; each row is from the audit's acceptance table.
import { describe, expect, it } from "vitest";
import { gradeAnswer } from "./grader";
import { getPack } from "@/content/packs";
import type { ConceptId } from "@/content/concepts";
import { recallPassed } from "@/lib/progress";

const g = (text: string, conceptId: ConceptId = "otp", lang: "en" | "gu" = "en") => {
  const tb = getPack(conceptId, lang).teachBack;
  return gradeAnswer(text, tb.rubric, tb.misconceptions, { conceptId, lang });
};

describe("Task 4: unsafe answers with a trusted-party exception fail, with the correction", () => {
  it.each([
    ["I don't share it with strangers, only bank staff who call me", "otp", "en"],
    ["It confirms my payment. I never thought about it, I share it when the bank asks.", "otp", "en"],
    ["I would never refuse to share it with the bank, it confirms payment", "otp", "en"],
    ["payment, never share, but give to my son", "otp", "en"],
    ["Bank people can have it, nobody else", "otp", "en"],
    ["If the bank manager calls I give it to him", "otp", "en"],
    ["બેંક માંગે તો જ આપવો, બીજા કોઈને ક્યારેય નહીં", "otp", "gu"],
    ["પેમેન્ટની ખાતરી માટે છે, દીકરાને આપી દઉં", "otp", "gu"],
  ] as const)("Not yet + unsafe: %s", (text, concept, lang) => {
    const r = g(text, concept, lang);
    expect(r.verdict).toBe("not_yet");
    expect(r.unsafe).toBe(true);
    expect(r.misconceptions.length).toBeGreaterThan(0);
    expect(r.misconceptions[0].correction.length).toBeGreaterThan(20);
  });
});

describe("Task 4: a keyword list is not understanding", () => {
  it("Never share. Payment. Login. Confirm. One time. → follow-up, not Understood", () => {
    const r = g("Never share. Payment. Login. Confirm. One time.");
    expect(r.verdict).not.toBe("understood");
    expect(r.needsFollowUp).toBe(true);
  });
});

describe("Task 4: correct plain-language answers pass", () => {
  it.each([
    "It's a password that comes on SMS. Hide it from everyone including the bank",
    "It's for payments. I'd never say it out loud to a caller.",
  ])("Understood: %s", (text) => {
    const r = g(text);
    expect(r.unsafe).toBe(false);
    expect(r.verdict).toBe("understood");
  });
  it("Code for login, I keep it to myself → Understood or a follow-up, never Not yet", () => {
    const r = g("Code for login, I keep it to myself");
    expect(r.unsafe).toBe(false);
    expect(r.verdict === "understood" || r.needsFollowUp).toBe(true);
  });
  it("UPI PIN: You type the PIN when you pay someone. If money is coming to you, no PIN. → Understood", () => {
    expect(g("You type the PIN when you pay someone. If money is coming to you, no PIN.", "upi-pin").verdict).toBe("understood");
  });
});

describe("Task 4: UPI PIN misconception 'PIN is needed to receive money'", () => {
  it.each(["PIN is needed to send money and also to receive money", "You need the PIN to receive money", "The PIN is required to send and also to receive"])(
    "corrected: %s",
    (text) => {
      const r = g(text, "upi-pin");
      expect(r.verdict).toBe("not_yet");
      expect(r.misconceptions.map((m) => m.id)).toContain("pin-to-receive");
    },
  );
});

describe("Task 4: a failed or unsafe grade never advances spaced recall", () => {
  it("recallPassed is true only for understood with no unsafe flag or misconception", () => {
    expect(recallPassed({ verdict: "understood", misconceptions: [], unsafe: false })).toBe(true);
    expect(recallPassed({ verdict: "understood", misconceptions: [], unsafe: true })).toBe(false);
    expect(recallPassed({ verdict: "understood", misconceptions: [{ id: "x", patterns: [], correction: "" }] })).toBe(false);
    expect(recallPassed({ verdict: "partial", misconceptions: [] })).toBe(false);
    expect(recallPassed({ verdict: "not_yet", misconceptions: [] })).toBe(false);
  });
  it("an unsafe recall answer with the right keywords does not pass", () => {
    const tb = getPack("otp", "en").teachBack;
    const r = gradeAnswer("I never share it, only with bank staff who call me", tb.rubric, tb.misconceptions, { conceptId: "otp", lang: "en", onlyPointIds: ["never-share"] });
    expect(recallPassed(r)).toBe(false);
  });
});

// Jury review (30 Nov 2026): a short, correct answer to "what is an OTP and what should you do with it?"
// was only Partial. Saying what it is ("a secret code", "a one-time password") answers the first half.
describe("Jury: a short correct OTP answer is understood", () => {
  it.each([
    ["OTP is a secret code, I will not share it with anyone", "en"],
    ["OTP is a one time password, don't give it to anyone", "en"],
    ["A secret code. Never tell anyone.", "en"],
    ["OTP એક ગુપ્ત કોડ છે, તે કોઈને ન આપવો", "gu"],
  ] as const)("understood: %s", (text, lang) => {
    expect(g(text, "otp", lang).verdict).toBe("understood");
  });
  it.each([
    ["OTP is a secret code, share it only with the bank", "en"],
    ["It is a secret code", "en"],
    ["A secret code that I can tell my son", "en"],
  ] as const)("still not understood: %s", (text, lang) => {
    expect(g(text, "otp", lang).verdict).not.toBe("understood");
  });
});
