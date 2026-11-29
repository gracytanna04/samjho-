import { describe, expect, it } from "vitest";
import { analyseSituation, SAFETY_EXAMPLES } from "./safety";

const level = (text: string, lang: "gu" | "en" = "en") => analyseSituation(text, lang).level;

describe("analyseSituation: high risk", () => {
  it.each([
    ["Someone called saying they're from my bank and asked for my OTP.", "en"],
    ["They asked me to enter my UPI PIN to receive money.", "en"],
    ["Customer care asked me to install the AnyDesk app.", "en"],
    ["A man on the phone wants the CVV on the back of my card.", "en"],
    ["Someone asked for my net banking password.", "en"],
    ["Please approve the collect request to get your refund.", "en"],
    ["A caller said I won a lottery and must pay a fee to get the prize.", "en"],
    ["કોઈએ ફોન કરીને બેંકમાંથી બોલું છું કહી OTP માંગ્યો.", "gu"],
    ["પૈસા મેળવવા માટે UPI PIN નાખવાનું કહે છે.", "gu"],
    ["કસ્ટમર કેરવાળા AnyDesk ઍપ ઇન્સ્ટૉલ કરવાનું કહે છે.", "gu"],
    ["લૉટરી જીત્યા છો, ઇનામ માટે ફી ભરો એવો ફોન આવ્યો.", "gu"],
    ["bank mathi phone aavyo ane otp mangyo", "gu"],
    ["koi scan qr karine paisa receive karvanu kahe che", "gu"],
  ] as const)("%s", (text, lang) => {
    const r = analyseSituation(text, lang);
    expect(r.level).toBe("high_risk");
    expect(r.showReporting).toBe(true);
    expect(r.safeSteps.length).toBeGreaterThan(2);
  });

  it("explains the OTP warning sign", () => {
    const r = analyseSituation("Someone asked for my OTP", "en");
    expect(r.detected).toContain("share_otp");
    expect(r.warningSigns.join(" ")).toMatch(/never ask/i);
  });
});

describe("analyseSituation: suspicious", () => {
  it.each([
    ["I got an SMS saying my account will be blocked today unless I update KYC through a link.", "en"],
    ["Someone sent a link saying I get cashback.", "en"],
    ["SMS આવ્યો કે આજે KYC અપડેટ નહીં કરો તો ખાતું બ્લૉક થશે, સાથે લિંક છે.", "gu"],
    ["A caller said he is from the police.", "en"],
    ["KYC update માટે ફોન આવ્યો", "gu"],
  ] as const)("%s", (text, lang) => {
    expect(level(text, lang)).toBe("suspicious");
  });

  it("asks whether money was taken", () => {
    expect(analyseSituation("Got a link on WhatsApp", "en").clarifyingQuestions.length).toBe(1);
  });
});

describe("analyseSituation: unclear", () => {
  it.each([["Something strange happened", "en"], ["મને ડર લાગે છે", "gu"], ["", "en"]] as const)("%s", (text, lang) => {
    const r = analyseSituation(text, lang);
    expect(r.level).toBe("unclear");
    expect(r.clarifyingQuestions).toHaveLength(3);
    expect(r.showReporting).toBe(false);
  });

  it("does not treat KYC alone as fraud", () => {
    expect(level("What about KYC?")).toBe("unclear");
  });
});

describe("analyseSituation: likely safe", () => {
  it("branch KYC is a normal banking step", () => {
    const r = analyseSituation("I went to the bank branch to do my KYC.", "en");
    expect(r.level).toBe("likely_safe");
    expect(r.safeSteps.join(" ")).toMatch(/branch|official/i);
  });

  it("Gujarati: KYC at the branch", () => {
    expect(level("બેંકની શાખામાં જઈને KYC કરાવ્યું", "gu")).toBe("likely_safe");
  });

  it("receiving money from family needs no PIN", () => {
    const r = analyseSituation("My son sent me money via UPI. Do I need to enter my PIN?", "en");
    expect(r.level).toBe("likely_safe");
    expect(r.safeSteps[0]).toMatch(/don't need to enter a PIN/i);
  });

  it("Gujarati: receiving money needs no PIN", () => {
    const r = analyseSituation("મારા દીકરાએ UPI થી પૈસા મોકલ્યા, શું મારે PIN નાખવો પડે?", "gu");
    expect(r.level).toBe("likely_safe");
  });
});

describe("analyseSituation: money already lost", () => {
  it.each([
    ["Money was debited from my account after I clicked a link", "en"],
    ["મારા ખાતામાંથી પૈસા કપાઈ ગયા", "gu"],
  ] as const)("%s", (text, lang) => {
    const r = analyseSituation(text, lang);
    expect(r.detected).toContain("money_lost");
    expect(r.showReporting).toBe(true);
    expect(r.safeSteps[0]).toMatch(/1930/);
  });
});

describe("privacy and output shape", () => {
  it("redacts secret-looking digits", () => {
    const r = analyseSituation("He asked for OTP 482913", "en");
    expect(r.redactedText).not.toMatch(/482913/);
    expect(r.redacted).toBe(true);
    expect(r.level).toBe("high_risk");
  });

  it("never returns a numeric score", () => {
    const r = analyseSituation("Someone asked for my OTP", "en") as Record<string, unknown>;
    expect(Object.keys(r)).not.toContain("score");
    expect(Object.values(r).some((v) => typeof v === "number")).toBe(false);
  });

  it("always includes the uncertainty note", () => {
    expect(analyseSituation("x", "gu").uncertaintyNote.length).toBeGreaterThan(10);
  });

  it("all examples produce a result in both languages", () => {
    for (const lang of ["gu", "en"] as const) {
      expect(SAFETY_EXAMPLES[lang]).toHaveLength(6);
      const levels = SAFETY_EXAMPLES[lang].map((e) => analyseSituation(e, lang).level);
      expect(levels.slice(0, 5).every((l) => l === "high_risk" || l === "suspicious")).toBe(true);
      expect(levels[5]).toBe("likely_safe");
    }
  });
});
