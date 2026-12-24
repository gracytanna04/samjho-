import { describe, expect, it } from "vitest";
import { decideHybrid } from "./hybrid";
import { checkLinks, withoutOfficialLinks } from "./linkCheck";

// Made-up details in layouts seen on real phones (docs/PHONE_MESSAGES_TEST.md).
const decide = (text: string) => decideHybrid({ text, lang: "en" });

describe("an ordinary message with the company's own link is not a warning", () => {
  it.each([
    "Paid Rs.470.00 to TEST SHOP from Paytm Balance. Updated Balance: Paytm Wallet- Rs 0. More Details: https://paytm.me/Ab-cd00",
    "Never share OTP. Your OTP to link Paytm Account to TestCab: 472000. Not You? Report https://ap.p-y.tm/abCD00",
    "You have successfully set the UPI PIN with the ABC app. If it's not you kindly contact your bank on helpline no. 18602580000 immediately. -ABC",
    "Dear Customer, your ABC Bank Account XX404 Statement from 01-Mar-26 to 31-Mar-26 has been generated. Please click the link to download the document https://ondemand.icicibank.com:8443/vs/Ab00",
    "Your Test Plan for 9800000000 expires today! Amount Rs. 249. Recharge at https://paytm.me/ab-cd0 on Paytm. Ignore if recharged",
  ])("%s", (text) => expect(["safe_looking", "cant_tell"]).toContain(decide(text).verdict));
});

describe("a real link pasted into a scam changes nothing", () => {
  it.each([
    "Your account will be blocked today. Update KYC at https://onlinesbi.sbi",
    "Share your OTP to stop the payment. Details: https://www.hdfcbank.com",
    "You won a lottery of Rs 5,00,000. Pay the fee at https://paytm.me/abc00",
    "Your UPI PIN has expired. Click https://paytm.me/abc00 and enter your PIN",
    "Please reset your UPI PIN and tell it to our officer. https://www.icicibank.com",
    "Install AnyDesk to get your refund. Help: https://www.sbi.co.in",
    "You have successfully set the UPI PIN. If it is not you call 9812345678 immediately",
    "Details at https://www.sbi.co.in or https://sbi-kyc-update.com",
    "Visit https://paytm.me.evil.example/x to know more",
    "Visit https://paytm.me@evil.example/x to know more",
  ])("%s", (text) => expect(["stop", "caution"]).toContain(decide(text).verdict));
});

it("an official link alone is never called ordinary, and Samjho still says not to tap links", () => {
  const r = decide("See https://www.sbi.co.in/web/offers for more");
  expect(r.verdict).toBe("cant_tell");
  expect(r.assessment.stepIds).toContain("no_links_apps");
});

it("the AI can still raise a message with an official link", () => {
  const ai = { signals: ["account_block_threat" as const], confidence: "high" as const, needsClarification: false };
  expect(["stop", "caution"]).toContain(decideHybrid({ text: "See https://www.sbi.co.in/web/offers for more", lang: "en", ai }).verdict);
});

it("takes out only official links", () => {
  expect(withoutOfficialLinks("Click here https://www.sbi.co.in/a now or http://bad.xyz/b").replace(/\s+/g, " ").trim()).toBe("now or http://bad.xyz/b");
});

it("two sentences without a space are not a web address, but a scam domain is", () => {
  expect(checkLinks("Keep it secure.Now visit us. Read the guidelines.Please wait")).toEqual([]);
  expect(checkLinks("go to paytmkyc.Help or evil.top or secure.login.xyz").map((l) => l.host)).toEqual(["paytmkyc.help", "evil.top", "secure.login.xyz"]);
});
