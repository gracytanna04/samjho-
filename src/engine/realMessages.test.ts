import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decideHybrid } from "./hybrid";
import { cleanMessage, COLUMNS, likelyRange, nameLeftIn, readSheet } from "./realMessages";

// Every message in this file is made up.
const row = (over: Partial<Record<keyof typeof COLUMNS, string>> = {}) => {
  const base = { person: "P1", permission: "Yes", type: "Scam", kind: "OTP", language: "English", message: "Your account is blocked, share the OTP", checked: "Yes", ...over };
  return Object.fromEntries(Object.entries(COLUMNS).map(([k, name]) => [name, base[k as keyof typeof base]]));
};

describe("cleanMessage", () => {
  it.each([
    ["482913 is your OTP", "000000 is your OTP"],
    ["તમારો OTP ૪૮૨૯૧૩ છે", "તમારો OTP 000000 છે"],
    ["cvv 123", "cvv 000"],
    ["Call 9812345678 or +91 98123 45678", "Call 9000000000 or +91 90000 00000"],
    ["a/c XX4821 debited Rs 5000 on 12-03-2026", "a/c XX0000 debited Rs 5000 on 12-03-2026"],
    ["₹1,00,000 credited, 12 March 2026", "₹1,00,000 credited, 12 March 2026"],
    ["Call 1800 123 4567 or 1930", "Call 1800 123 4567 or 1930"],
    ["pay asha.p@okaxis", "pay name@okaxis"],
    ["go to http://sbi-kyc.xyz/login/aB3x9?id=77", "go to http://sbi-kyc.xyz/login/0"],
  ])("%s", (before, after) => expect(cleanMessage(before)).toBe(after));

  it("never makes a verdict on our own test messages weaker or stronger", () => {
    const { cases } = JSON.parse(readFileSync("datasets/test/messages.json", "utf8")) as { cases: { id: string; lang: "en" | "gu"; text: string }[] };
    expect(cases.length).toBeGreaterThan(20);
    const changed = cases.filter((c) => decideHybrid({ text: c.text, lang: c.lang }).verdict !== decideHybrid({ text: cleanMessage(c.text), lang: c.lang }).verdict);
    expect(changed.map((c) => c.id)).toEqual([]);
  });
});

it("finds a name after a greeting or a title", () => {
  expect(nameLeftIn("Dear Asha, your card is ready")).toBe(true);
  expect(nameLeftIn("Contact Mr. Verma today")).toBe(true);
  expect(nameLeftIn("Dear Customer, your card is ready")).toBe(false);
  expect(nameLeftIn("Dear NAME, your card is ready")).toBe(false);
});

describe("readSheet", () => {
  it("scores only rows with permission, a sure label and no name", () => {
    const { messages, heldBack } = readSheet([
      row(),
      row({ message: "YOUR account is blocked. Share the OTP!" }),
      row({ message: "A", permission: "" }),
      row({ message: "B", type: "Not sure" }),
      row({ message: "Dear Asha, hello" }),
      row({ message: "C", language: "Hindi" }),
      row({ message: "" }),
      row({ person: "", type: "", message: "" }),
      row({ message: "Rs 500 debited", type: "Genuine", language: "Gujarati in English letters", checked: "" }),
    ]);
    expect(messages.map((m) => [m.id, m.label, m.lang, m.checked])).toEqual([["real-2", "scam", "en", true], ["real-10", "safe", "gu", false]]);
    expect(heldBack).toEqual([
      { row: 3, why: "repeat" }, { row: 4, why: "no permission" }, { row: 5, why: "not sure" },
      { row: 6, why: "name left in" }, { row: 7, why: "language" }, { row: 8, why: "no message" },
    ]);
  });
  it("says which column is missing", () => expect(() => readSheet([{ Message: "x" }])).toThrow("Permission"));
});

it("gives a wide range for a small set", () => {
  const [low, high] = likelyRange(9, 10)!;
  expect(low).toBeCloseTo(0.596, 2);
  expect(high).toBeCloseTo(0.982, 2);
  expect(likelyRange(0, 0)).toBeNull();
});
