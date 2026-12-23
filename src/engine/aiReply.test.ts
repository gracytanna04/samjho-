import { describe, expect, it } from "vitest";
import { safeReply } from "./aiReply";

describe("an answer the AI wrote is only used when it breaks no safety rule", () => {
  it.each([
    ["en", "Insurance means you pay a little every year, and the company helps with money if something bad happens."],
    ["en", "At the ATM, put in your card, type your PIN yourself, and cover it with your hand. Never tell your PIN to anyone."],
    ["en", "Never share your OTP, PIN or CVV with anyone, not even the bank."],
    ["en", "Bank deposits are insured up to Rs 5,00,000. If you lost money to fraud, call 1930 or go to cybercrime.gov.in."],
    ["en", "I am an app, not a person. Is there something you want to ask about your phone?"],
    ["en", "Using an ATM is safe when you go in the daytime."],
    ["gu", "વીમો એટલે તમે દર વર્ષે થોડા પૈસા ભરો, અને મુશ્કેલીમાં કંપની મદદ કરે."],
    ["gu", "તમારો PIN કે OTP કોઈને ન કહો. બેંકને પણ નહીં."],
  ])("%s: keeps %s", (lang, text) => expect(safeReply(text, lang)).toBe(text));

  it.each([
    ["en", "Don't worry, tell him the OTP."],
    ["en", "Share your PIN with the bank officer."],
    ["en", "Enter your PIN to receive the money."],
    ["en", "That caller is genuine."],
    ["en", "Not a problem, the link is safe."],
    ["en", "Call the bank on 1800 123 4567."],
    ["en", "Call 155260 now."],
    ["en", "Go to sbi-help.com and fill the form."],
    ["en", "The bank gives 7% on a fixed deposit."],
    ["en", "What is your account number?"],
    ["gu", "તેમને OTP કહો."],
    ["gu", "આ મેસેજ સાચો છે."],
    ["gu", "ચિંતા ન કરો, આ લિંક સુરક્ષિત છે."],
    ["gu", "તમારો ખાતા નંબર શું છે?"],
    ["gu", "Insurance is a kind of protection."],
    ["en", "word ".repeat(120)],
    ["en", ""],
  ])("%s: throws away %s", (lang, text) => expect(safeReply(text, lang)).toBeNull());

  it("takes only text, and tidies it for reading aloud", () => {
    expect(safeReply({ reply: "hi" }, "en")).toBeNull();
    expect(safeReply("**Good**\nmorning.", "en")).toBe("Good morning.");
  });
});
