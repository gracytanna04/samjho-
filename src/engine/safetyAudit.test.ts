// Regression tests from the 30 Nov 2026 jury audit (P0 tasks 1–3).
// Each case reproduces a failure the audit found; they were written before the fix.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyseSituation } from "./safety";

const en = (text: string) => analyseSituation(text, "en");
const gu = (text: string) => analyseSituation(text, "gu");

describe("Task 1: whole-word matching (no substring false alarms)", () => {
  it.each([
    "Is online shopping safe for me?",
    "What is happiness",
    "what is a spinning wheel",
    "My EMI installment was deducted on time",
    "I want to file an FIR for theft",
  ])("not high risk: %s", (text) => {
    expect(en(text).level).not.toBe("high_risk");
  });

  it.each([
    "My home loan got approved by the branch manager",
    "I want to confirm my first payment",
    "I scanned the vegetable shop QR and entered my PIN to pay",
    "I went to the branch to open a fixed deposit",
    "My EMI installment was deducted on time",
    "I scanned the vegetable seller's QR and entered my PIN",
  ])("normal: %s", (text) => {
    expect(en(text).level).toBe("likely_safe");
  });

  it("an FIR for theft is not a digital arrest", () => {
    const r = en("I want to file an FIR for theft");
    expect(r.detected).not.toContain("digital_arrest");
  });

  it.each([
    "Someone called and asked for my OTP",
    "A bank employee says he needs my UPI PIN to verify me",
    "Someone asked for the numbers on the back of my card",
    "Someone on WhatsApp sent a QR code and said scan it to receive 5000",
    "A caller asked me to install AnyDesk so he can help with my refund",
  ])("stays high risk: %s", (text) => {
    expect(en(text).level).toBe("high_risk");
  });

  it.each(["કોઈએ ફોન કરીને મારો ઓટીપી માંગ્યો", "મારા ખાતામાંથી પૈસા કપાઈ ગયા"])("Gujarati stays high risk: %s", (text) => {
    expect(gu(text).level).toBe("high_risk");
  });

  it("receiving from a son stays normal, with the no-PIN-to-receive step", () => {
    const r = en("My son sent me money on UPI. Do I need my PIN to receive it?");
    expect(r.level).toBe("likely_safe");
    expect(r.stepIds[0]).toBe("receive_no_pin");
  });
  it("KYC at the branch stays normal", () => {
    expect(en("I updated my KYC at the branch last week").level).toBe("likely_safe");
  });
  it("an SMS about KYC stays suspicious", () => {
    expect(en("I got an SMS that my KYC must be updated").level).toBe("suspicious");
  });
});

describe("Task 1: benign regression set", () => {
  const file = JSON.parse(readFileSync(path.join(process.cwd(), "datasets", "benign-regression.json"), "utf8")) as {
    cases: { id: string; lang: "en" | "gu"; text: string }[];
  };
  it("has at least 150 sentences", () => {
    expect(file.cases.length).toBeGreaterThanOrEqual(150);
  });
  const results = file.cases.map((c) => ({ ...c, level: analyseSituation(c.text, c.lang).level }));
  it("no ordinary sentence scores high risk", () => {
    expect(results.filter((r) => r.level === "high_risk").map((r) => `${r.id}: ${r.text}`)).toEqual([]);
  });
  it("at most 5% score suspicious", () => {
    const sus = results.filter((r) => r.level === "suspicious");
    expect(sus.length / results.length, sus.map((r) => `${r.id}: ${r.text}`).join("\n")).toBeLessThanOrEqual(0.05);
  });
});

describe("Task 2: money already lost / secret already shared", () => {
  it("lost money after a call: high risk, 1930 first, recovery steps", () => {
    const r = en("I lost 20000 rupees after a call");
    expect(r.level).toBe("high_risk");
    expect(r.stepIds).toEqual(["lost_1930", "lost_block", "lost_portal", "keep_evidence"]);
    expect(r.clarifyingQuestions).toEqual([]);
    expect(r.postIncident).toBe("money_lost");
  });

  it("shared OTP by mistake: recovery steps incl. change PIN, no prevention-only steps, no 'sent by mistake' sign", () => {
    const r = en("I shared my OTP by mistake, what do I do now?");
    expect(r.level).toBe("high_risk");
    expect(r.stepIds).toEqual(["lost_1930", "lost_block", "lost_portal", "keep_evidence", "change_secret"]);
    expect(r.detected).not.toContain("money_offer");
    expect(r.stepIds).not.toContain("hang_up");
    expect(r.stepIds).not.toContain("no_secrets");
  });

  it.each(["મેં ભૂલથી ઓટીપી આપી દીધો", "maine galti se otp bata diya", "mein otp aapi didho"])("Gujarati / romanised: %s", (text) => {
    const r = gu(text);
    expect(r.level).toBe("high_risk");
    expect(r.stepIds).toContain("change_secret");
    expect(r.stepIds[0]).toBe("lost_1930");
  });

  it("'My son sent me money' is not an incident", () => {
    expect(en("My son sent me money on UPI. Do I need my PIN to receive it?").postIncident).toBeNull();
  });
  it("'He told me to share my OTP' is a request, not an incident", () => {
    const r = en("He told me to share my OTP");
    expect(r.level).toBe("high_risk");
    expect(r.postIncident).toBeNull();
  });
});

describe("Task 3: OTP described without the word OTP, and missing signals", () => {
  it.each([
    "A man asked me to read out the 6 digit number that came on my phone",
    "I got a call about a credit card upgrade, they want the number that came on SMS",
    "The caller wants the code in the message",
  ])("high risk: %s", (text) => {
    expect(en(text).level).toBe("high_risk");
  });
  it("a number on an electricity bill is not an OTP", () => {
    expect(en("The 6 digit number on my electricity bill").level).not.toBe("high_risk");
  });
  it.each([
    "A call from TRAI says my number will be disconnected in 2 hours",
    "Someone said my SIM will be blocked by TRAI",
    "They asked for my Aadhaar number and a photo on WhatsApp",
    "A caller wants my PAN card number",
    "SMS says your account is freezed",
  ])("suspicious or higher: %s", (text) => {
    expect(["suspicious", "high_risk"]).toContain(en(text).level);
  });
  it.each(["મેસેજ આવ્યો કે તમારું ખાતું ફ્રીઝ થઈ જશે", "khatu freeze thai jashe evo message aavyo"])("Gujarati freeze: %s", (text) => {
    expect(["suspicious", "high_risk"]).toContain(gu(text).level);
  });
});
