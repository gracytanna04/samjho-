import { describe, expect, it } from "vitest";
import { analyseSituation } from "./safety";

const lost = (t: string, lang: "en" | "gu" | "hi" = "en") => analyseSituation(t, lang).postIncident;

describe("someone else took the money", () => {
  it.each([
    ["He took ₹18,000 from me after the call", "en"],
    ["The caller took 18000 rupees", "en"],
    ["They withdrew ₹5,000 from my account", "en"],
    ["Someone stole 2000 rupees through UPI", "en"],
    ["Fake bank man looted my money", "en"],
    ["તેણે મારા ₹18,000 લઈ લીધા", "gu"],
    ["ફોન કરનાર મારા ખાતામાંથી પૈસા ઉપાડી લીધા", "gu"],
    ["ઠગે મારા પૈસા લઈ ગયો", "gu"],
    ["उसने मेरे ₹18,000 ले लिए", "hi"],
    ["मेरे खाते से पैसे कट गए", "hi"],
    ["फ़ोन करने वाले ने 5000 रुपये निकाल लिए", "hi"],
    ["usne mere 18000 rupees le liye", "en"],
  ] as const)("%s", (text, lang) => expect(lost(text, lang)).toBe("money_lost"));

  it.each([
    "I took ₹500 from the ATM",
    "We withdrew 2000 rupees for the wedding",
    "I took out money from my account to pay rent",
    "My EMI of ₹4,000 was deducted on time",
  ])("not a loss: %s", (text) => expect(lost(text)).toBeNull());
});
