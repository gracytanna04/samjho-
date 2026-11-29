import { describe, expect, it } from "vitest";
import { detectConcept } from "./intent";

describe("detectConcept", () => {
  it.each([
    ["OTP એટલે શું?", "otp"],
    ["ઓટીપી શું છે", "otp"],
    ["What is an OTP?", "otp"],
    ["UPI PIN શેના માટે હોય છે?", "upi-pin"],
    ["યુપીઆઈ પિન", "upi-pin"],
    ["KYC update link aavi", "kyc"],
    ["કેવાયસી", "kyc"],
    ["CVV kone kehvay?", "cvv"],
    ["મારું ખાતું બ્લૉક થઈ જશે એવો ફોન આવ્યો.", "account-blocked"],
    ["my account will be blocked", "account-blocked"],
  ])("%s → %s", (text, expected) => {
    expect(detectConcept(text).conceptId).toBe(expected);
  });

  it("returns null for unrelated speech", () => {
    expect(detectConcept("આજે હવામાન કેવું છે?")).toEqual({ conceptId: null, confidence: 0 });
  });
});
