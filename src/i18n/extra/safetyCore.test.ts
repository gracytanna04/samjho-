import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { GLOSSARY, isSafetyCritical, lostGlossary, safetyFallback } from "./safetyCore";
import { englishLeaves, CORE_PARTS, PACK_IDS } from "./sources";

describe("safety core", () => {
  it("covers the promise, RUKO, verdicts, steps, golden rules and reporting", () => {
    const s = englishLeaves("str:safety");
    for (const path of ["levelHigh", "levelSafe", "rukoBody", "steps.no_secrets", "golden.0", "golden.2", "report1930", "reportPortal", "why.unclear"]) {
      expect(isSafetyCritical("str:safety", path, s[path]), path).toBe(true);
    }
    const ui = englishLeaves("str:ui");
    expect(isSafetyCritical("str:ui", "trustBody", ui.trustBody)).toBe(true);
    expect(isSafetyCritical("misc", "unsafeCorrection", "x")).toBe(true);
  });

  it("any app line with 1930, cybercrime.gov.in or a 'never share' rule counts too", () => {
    for (const part of [...CORE_PARTS, ...PACK_IDS.map((i) => `pack:${i}`)]) {
      for (const [path, en] of Object.entries(englishLeaves(part))) {
        if (/1930|cybercrime\.gov\.in/.test(en)) expect(isSafetyCritical(part, path, en), `${part} ${path}`).toBe(true);
      }
    }
  });

  it("does not swallow ordinary screen text or whole lessons", () => {
    expect(isSafetyCritical("str:safety", "title", "Check a call or message")).toBe(false);
    expect(isSafetyCritical("str:elder", "close", "Close")).toBe(false);
    const pack = englishLeaves(`pack:${PACK_IDS[0]}`);
    const safety = Object.entries(pack).filter(([p, en]) => isSafetyCritical(`pack:${PACK_IDS[0]}`, p, en));
    expect(safety.length).toBeLessThan(Object.keys(pack).length / 2);
  });

  it("glossary terms must survive exactly", () => {
    expect(GLOSSARY).toContain("cybercrime.gov.in");
    expect(lostGlossary("Never share your OTP or UPI PIN. Call 1930.", "த உங்கள் OTP அல்லது UPI PIN ஐ பகிர வேண்டாம். 1930 அழைக்கவும்.")).toEqual([]);
    expect(lostGlossary("Never share your OTP.", "உங்கள் ஓடிபி பகிர வேண்டாம்.")).toEqual(["OTP"]);
    expect(lostGlossary("Call 1930 or visit cybercrime.gov.in", "1930 அழைக்கவும்")).toEqual(["cybercrime.gov.in"]);
    expect(lostGlossary("RUKO", "ருகோ")).toEqual(["RUKO"]);
  });

  it("fallback shows English, plus the checked Hindi line when there is one", () => {
    expect(safetyFallback("Call 1930", undefined)).toBe("Call 1930");
    expect(safetyFallback("Call 1930", "1930 पर कॉल करें")).toBe("Call 1930 / 1930 पर कॉल करें");
  });
});

