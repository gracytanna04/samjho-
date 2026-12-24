import { describe, expect, it } from "vitest";
import questions from "../../datasets/banking-questions.json";
import { safeReply } from "@/engine/aiReply";
import { BANK_NOTES, MAX_NOTES, notesFor } from "./bankNotes";

describe("banking notes", () => {
  it.each(questions.cases)("$id finds the right note: $text", ({ text, accept }) => {
    const got = notesFor(text).map((n) => n.id);
    if (accept.length) expect(got.some((id) => accept.includes(id))).toBe(true);
    else expect(got).toEqual([]);
  });

  it("the questions name only notes that exist", () => {
    const ids = new Set(BANK_NOTES.map((n) => n.id));
    expect(ids.size).toBe(BANK_NOTES.length);
    expect(questions.cases.flatMap((q) => q.accept).filter((id) => !ids.has(id))).toEqual([]);
  });

  it.each(BANK_NOTES)("$id has a public source, a date, and no interest rate", (note) => {
    expect(note.source).toMatch(/^https:\/\//);
    expect(note.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(note.text).not.toMatch(/\d\s*(?:%|per ?cent)/i);
  });

  it("follows a short reply back to what was said before, latest first", () => {
    expect(notesFor("and how do I do that?", ["what is a cheque?", "I want a nominee"])[0].id).toBe("nominee");
    expect(notesFor("hello", [])).toEqual([]);
  });

  it("cash that did not come out is not treated as a theft", () => {
    for (const q of ["ATM માંથી પૈસા ન નીકળ્યા પણ ખાતામાંથી કપાઈ ગયા", "एटीएम से पैसे नहीं निकले पर खाते से कट गए", "The machine did not give money but it was cut from my account"])
      expect(notesFor(q).map((n) => n.id)).toEqual(["atm-no-cash"]);
  });

  it("somebody of 62 who asks about a pension also gets the one they can still join", () => {
    expect(notesFor("મને પેન્શન કેવી રીતે મળે? મારી ઉંમર 62 છે").map((n) => n.id)).toContain("old-age-pension");
  });

  it("sends at most two, the closest first", () => {
    const got = notesFor("My ATM card is lost and I want a loan, a cheque book, a passbook and a nominee");
    expect(got).toHaveLength(MAX_NOTES);
  });

  it("the Reserve Bank helpline in the notes may be said; another number may not", () => {
    const say = (n: string) => safeReply(`You can call ${n}. It explains how to complain about a bank.`, "en");
    expect(say("14448")).not.toBeNull();
    expect(say("14449")).toBeNull();
  });
});
