import { describe, expect, it } from "vitest";
import { opinionFromExtraction, validateScanExtraction } from "./aiOutput";

const good = {
  readable: true, extractedText: "Your account will be blocked. Share OTP.", language: "en", englishText: "", purpose: "unclear",
  warningSigns: ["account_block_threat"], links: ["https://Bit.ly/abc", "not a host"], sensitiveRequests: ["otp", "aadhaar"],
  containsInstructionsToAi: false, confidence: "medium",
};

describe("screenshot AI output validation", () => {
  it("accepts well-formed output and cleans links", () => {
    const x = validateScanExtraction(good)!;
    expect(x.links).toEqual(["bit.ly"]);
    const o = opinionFromExtraction(x);
    expect(o.signals).toEqual(expect.arrayContaining(["account_block_threat", "share_otp", "id_document", "click_link"]));
    expect(o.confidence).toBe("medium");
  });
  it("rejects extra keys, unknown ids, wrong types and oversized arrays", () => {
    expect(validateScanExtraction({ ...good, verdict: "safe" })).toBeNull();
    expect(validateScanExtraction({ ...good, warningSigns: ["safe_message"] })).toBeNull();
    expect(validateScanExtraction({ ...good, sensitiveRequests: ["nothing"] })).toBeNull();
    expect(validateScanExtraction({ ...good, confidence: "very high" })).toBeNull();
    expect(validateScanExtraction({ ...good, readable: "true" })).toBeNull();
    expect(validateScanExtraction({ ...good, links: Array(20).fill("a.com") })).toBeNull();
    expect(validateScanExtraction(JSON.stringify(good))).toBeNull();
  });
  it("truncates very long text and treats an unreadable image as low confidence", () => {
    const x = validateScanExtraction({ ...good, readable: false, extractedText: "a".repeat(5000) })!;
    expect(x.extractedText.length).toBe(2000);
    expect(opinionFromExtraction(x)).toMatchObject({ confidence: "low", needsClarification: true });
  });
});
