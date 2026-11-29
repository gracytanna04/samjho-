import { describe, expect, it } from "vitest";
import { detectConcept } from "./intent";

describe("detectConcept", () => {
  it.each([
    ["OTP એટલે શું?", "otp"],
    ["ઓટીપી શું છે", "otp"],
    ["What is an OTP?", "otp"],
    ["UPI PIN શેના માટે હોય છે?", "upi-pin"],
    ["યુપીઆઈ પિન", "upi-pin"],
    ["KYC update link aavi", "fake-kyc-link"],
    ["KYC શું છે?", "kyc"],
    ["UPI collect request એટલે શું?", "upi-collect"],
    ["કોઈએ પેમેન્ટ રિક્વેસ્ટ મોકલી", "upi-collect"],
    ["QR code scam vishe samjavo", "qr-scam"],
    ["ક્યુઆર કોડ સ્કેન કરવાનું કહે છે", "qr-scam"],
    ["They asked me to install AnyDesk", "screen-share"],
    ["સ્ક્રીન શેર ઍપ શું છે", "screen-share"],
    ["instant loan app asks a fee", "fake-loan-app"],
    ["લોન ઍપ વિશે સમજાવો", "fake-loan-app"],
    ["What is a SIM swap?", "sim-swap"],
    ["મારા સિમમાં નેટવર્ક જતું રહ્યું", "sim-swap"],
    ["I found a customer care number on Google", "fake-customer-care"],
    ["કસ્ટમર કેર નંબર ગૂગલ પરથી લીધો", "fake-customer-care"],
    ["Someone said I am under digital arrest", "digital-arrest"],
    ["ડિજિટલ અરેસ્ટ એટલે શું", "digital-arrest"],
    ["CBI officer video call", "digital-arrest"],
    ["KYC ની લિંક WhatsApp પર આવી", "fake-kyc-link"],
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
