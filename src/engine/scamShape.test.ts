import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decideHybrid } from "./hybrid";
import { detectScamShape } from "./scamShape";

const verdict = (text: string) => decideHybrid({ text, lang: "en" }).verdict;
const cases = (file: string) => (JSON.parse(readFileSync(file, "utf8")) as { cases: { id: string; label?: string; half?: string; text: string }[] }).cases;

describe("messages shaped like reported scams get a warning", () => {
  // Rewritten in our own words from the kinds seen in the study half.
  it.each([
    "Dear Consumer your Elecricity will be dis-connected at 9 pm, last bill was not update. Call electricity officer",
    "Your Airtel SIM has been Bloc,ked, KYC pending. Please contact us",
    "Dear user your Y0NO a/c has been suspanded",
    "Your 98XXXX12 is selected for Rs 3000 directly in your account. Register now",
    "Your A/C XX0000 can be credited with Rs 9000. Check now",
    "I want to transfer 4 million dollars to you for the poor. Contact me",
    "Your mobile no has won 2 crore. To claim send your name and age",
    "A lawyer is appointed against you for your loan dues",
  ])("%s", (text) => {
    const r = decideHybrid({ text, lang: "en" });
    expect(["stop", "caution"]).toContain(r.verdict);
    expect(r.assessment.warningSigns.length).toBeGreaterThan(0);
    expect(r.notice).toBeNull();
  });
});

describe("genuine messages do not have a scam shape", () => {
  it("on the look-alikes and every safe message we have", () => {
    const files = ["genuine-lookalikes", "message-cases", "fresh-messages", "safety-cases", "test/messages"];
    const safe = files.flatMap((f) => cases(`datasets/${f}.json`).filter((c) => c.label === "safe"));
    expect(safe.length).toBeGreaterThan(100);
    expect(safe.filter((c) => detectScamShape(c.text).length).map((c) => c.id)).toEqual([]);
  });
  it.each([
    "Rs 2,000 credited to your a/c XX0000. Check balance on the bank app.",
    "Power will be off tomorrow for maintenance. For help contact the area officer.",
    "Your credit card is approved. Download the bank app and set your limits.",
  ])("%s", (text) => expect(detectScamShape(text)).toEqual([]));
  it("still says a plain credit notice looks ordinary", () => expect(verdict("INR 55,000 is credited to your A/c XX0000 through NEFT. Avl bal Rs 61,200.")).toBe("safe_looking"));
});
