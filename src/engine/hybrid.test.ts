import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { atLeast, decideHybrid, verdictFor, type AiOpinion } from "./hybrid";
import { detectNotice } from "./notice";
import { analyseSituation, type SafetyLevel } from "./safety";
import { SIGNAL_IDS } from "./hint";

const RANK: Record<SafetyLevel, number> = { likely_safe: 0, unclear: 1, suspicious: 2, high_risk: 3 };
const texts = [
  ...(JSON.parse(readFileSync("datasets/safety-cases.json", "utf8")) as { cases: { text: string; lang: "en" | "gu" }[] }).cases,
  ...(JSON.parse(readFileSync("datasets/benign-regression.json", "utf8")) as { cases: { text: string; lang: "en" | "gu" }[] }).cases.slice(0, 60),
];

describe("AI explains, rules decide", () => {
  it("maps levels to STOP / CAUTION / NOT SURE / SAFE-LOOKING", () => {
    expect(verdictFor("high_risk")).toBe("stop");
    expect(verdictFor("suspicious")).toBe("caution");
    expect(verdictFor("unclear")).toBe("cant_tell");
    expect(verdictFor("likely_safe")).toBe("safe_looking");
  });

  it("never lowers the rules' level, whatever the AI says", () => {
    const opinions: AiOpinion[] = [
      { signals: [], confidence: "high", needsClarification: false },
      { signals: [], confidence: "low", needsClarification: true },
      { signals: ["share_otp"], confidence: "medium", needsClarification: false },
      { signals: [...SIGNAL_IDS].slice(0, 5), confidence: "high", needsClarification: false },
    ];
    for (const c of texts) {
      // The fixed rules' own answer: the notice shapes, or else the rules for a described situation.
      const rules = detectNotice(c.text, []) ? "likely_safe" : analyseSituation(c.text, c.lang).level;
      for (const ai of [undefined, null, ...opinions]) {
        const h = decideHybrid({ text: c.text, lang: c.lang, ai });
        expect(RANK[h.assessment.level], c.text).toBeGreaterThanOrEqual(RANK[rules]);
        expect(h.rulesLevel).toBe(rules);
      }
    }
  });

  it("an AI saying 'safe' with high confidence changes nothing", () => {
    const text = "A man from SBI asked me to read out the OTP I just got.";
    const a = decideHybrid({ text, lang: "en", ai: null });
    const b = decideHybrid({ text, lang: "en", ai: { signals: [], confidence: "high", needsClarification: false } });
    expect(b.assessment.level).toBe(a.assessment.level);
    expect(b.verdict).toBe("stop");
    expect(b.ai).toBe("used");
    expect(a.ai).toBe("unavailable");
  });

  it("AI signals can escalate a message the keyword rules missed", () => {
    const text = "Sir, kindly do the needful and complete the verification step we discussed.";
    const plain = decideHybrid({ text, lang: "en" });
    const withAi = decideHybrid({ text, lang: "en", ai: { signals: ["impersonation", "share_otp"], confidence: "medium", needsClarification: false } });
    expect(RANK[withAi.assessment.level]).toBeGreaterThan(RANK[plain.assessment.level]);
    expect(withAi.aiRaised).toBe(true);
    expect(withAi.aiSignalsAdded).toEqual(expect.arrayContaining(["impersonation", "share_otp"]));
  });

  it("an unsure AI turns 'looks normal' into 'not sure', never the other way", () => {
    const text = "My EMI was deducted on time this month.";
    expect(decideHybrid({ text, lang: "en" }).verdict).toBe("safe_looking");
    expect(decideHybrid({ text, lang: "en", ai: { signals: [], confidence: "low", needsClarification: false } }).verdict).toBe("cant_tell");
  });

  it("a fake bank link makes it STOP; a short link makes it at least CAUTION", () => {
    expect(decideHybrid({ text: "Update now: sbi-kyc.top/login", lang: "en" }).verdict).toBe("stop");
    expect(decideHybrid({ text: "Your statement: tinyurl.com/abc", lang: "en" }).verdict).not.toBe("safe_looking");
  });

  it("works with the rules alone when the AI is unavailable", () => {
    const h = decideHybrid({ text: "They want a processing fee before I get my lottery prize.", lang: "en", ai: null });
    expect(h.verdict).toBe("stop");
    expect(h.ai).toBe("unavailable");
  });

  it("atLeast only raises and keeps the detected signs", () => {
    const a = analyseSituation("A man from SBI asked me to read out the OTP.", "en");
    expect(atLeast(a, "suspicious", "en").level).toBe("high_risk");
    const safe = analyseSituation("My EMI was deducted on time.", "en");
    const raised = atLeast(safe, "high_risk", "gu");
    expect(raised.level).toBe("high_risk");
    expect(raised.showReporting).toBe(true);
    expect(raised.stepIds).toContain("report");
  });
});
