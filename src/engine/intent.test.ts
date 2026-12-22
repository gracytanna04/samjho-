// The shared intent layer: the same words get the same reply in Talk, in a lesson, on the typed lesson page and on Check.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { answerInsteadOfCheck, answerTeachBack, initialContext, lessonContext, respond, startFromCheck, startRevision } from "./conversation";
import { isPlainBankingQuestion, readIntent } from "./intent";
import { SOURCES } from "@/content/sources";

const deps = { dueIds: [] };
type Lang = "en" | "gu";

const BLOCK: [string, Lang][] = [
  ["How do I block my ATM card?", "en"], ["I lost my debit card", "en"], ["please block my card", "en"], ["mera card kho gaya", "en"],
  ["મારું ATM કાર્ડ કેવી રીતે બંધ કરાવું?", "gu"], ["મારું કાર્ડ ખોવાઈ ગયું છે", "gu"], ["atm card block kevi rite karvu", "gu"],
];
const HAPPENED: [string, Lang][] = [
  ["I shared my OTP.", "en"], ["I gave my PIN to a man on the phone", "en"], ["મેં OTP આપી દીધો", "gu"], ["maro otp aapi didho", "gu"],
];
const ASKED: [string, Lang][] = [
  ["Someone is asking for my UPI PIN.", "en"], ["The caller wants my OTP", "en"], ["bank wala pin maang raha hai", "en"],
  ["કોઈ મારો UPI PIN માંગે છે", "gu"], ["koi maro upi pin mange chhe", "gu"],
];

describe("urgent words come before quiz grading, everywhere", () => {
  it.each(BLOCK)("block a card: %s", (text, lang) => {
    const s = CONVERSATION_STRINGS[lang];
    for (const ctx of [initialContext(lang), lessonContext(lang, "otp"), startRevision(initialContext(lang), ["kyc"]).ctx]) {
      const r = respond(ctx, { text }, deps);
      expect(r.turns[0].text).toBe(s.blockCard);
      expect(r.effects).toEqual([]);
    }
    expect(answerTeachBack(lessonContext(lang, "upi-pin"), text).aside?.text).toBe(s.blockCard);
    expect(answerInsteadOfCheck(text, lang)?.turn.text).toBe(s.blockCard);
  });

  it.each(HAPPENED)("it already happened: %s", (text, lang) => {
    for (const ctx of [initialContext(lang), lessonContext(lang, "otp"), startRevision(initialContext(lang), ["kyc"]).ctx]) {
      const r = respond(ctx, { text }, deps);
      expect(r.turns[0].safety?.postIncident).toBeTruthy();
      expect(r.turns[0].text).toContain("1930");
      expect(r.effects).toEqual([]);
    }
    const typed = answerTeachBack(lessonContext(lang, "otp"), text);
    expect(typed.aside?.safety?.stepIds).toEqual(expect.arrayContaining(["lost_1930", "lost_block", "keep_evidence"]));
    expect(typed.effects).toEqual([]);
    expect(typed.ctx.attempt).toBe(0);
    expect(answerInsteadOfCheck(text, lang)).toBeNull(); // the safety check itself shows these steps
  });

  it.each(ASKED)("somebody wants a secret: %s", (text, lang) => {
    const s = CONVERSATION_STRINGS[lang];
    for (const ctx of [initialContext(lang), lessonContext(lang, "upi-pin"), startRevision(initialContext(lang), ["kyc"]).ctx]) {
      const r = respond(ctx, { text }, deps);
      expect(r.turns[0].text).toBe(s.neverTell); // before any "Is that right?"
      expect(r.effects).toEqual([]);
    }
    const typed = answerTeachBack(lessonContext(lang, "upi-pin"), text);
    expect(typed.aside?.text.startsWith(s.neverTell)).toBe(true);
    expect(typed.aside?.safety?.level).toBe("high_risk");
  });

  it("a threat about a card is checked as a scam, not treated as a request to block it", () => {
    for (const t of ["They said my ATM card will be blocked today", "I got a message that my card has been blocked, click the link"]) {
      expect(readIntent(t, "en")).not.toBe("block_card");
      expect(answerInsteadOfCheck(t, "en")).toBeNull();
    }
  });
});

describe("the typed lesson box", () => {
  it("answers the person's own question, keeps the lesson question and uses up no try", () => {
    const ctx = lessonContext("en", "otp");
    const r = answerTeachBack(ctx, "what is a mutual fund?");
    expect(r.aside?.text).toBe(CONVERSATION_STRINGS.en.sideUnknown);
    expect(r.openQuestion).toBe(true);
    expect(r.ctx).toBe(ctx);
    expect(r.effects).toEqual([]);
    const found = answerTeachBack(ctx, "what is a mutual fund?", undefined, { text: "From the lessons.", sources: [SOURCES.rbi] });
    expect(found.aside).toMatchObject({ text: "From the lessons.", sources: [SOURCES.rbi] });
  });

  it("still grades every synthetic teach-back answer (the off-topic cases are real questions, about cricket)", () => {
    const { cases } = JSON.parse(readFileSync("datasets/teachback-answers.json", "utf8")) as { cases: { conceptId: never; lang: Lang; text: string; kind: string }[] };
    const swallowed = cases.filter((c) => c.kind !== "off_topic" && answerTeachBack(lessonContext(c.lang, c.conceptId), c.text).aside).map((c) => c.text);
    expect(swallowed).toEqual([]);
  });
});

describe("the Check page only answers plain questions", () => {
  it("never takes a scam message for a question", () => {
    for (const file of ["message-cases", "fresh-messages", "adversarial-cases", "safety-cases"]) {
      const { cases } = JSON.parse(readFileSync(`datasets/${file}.json`, "utf8")) as { cases: { label?: string; lang: Lang; text: string }[] };
      const taken = cases.filter((c) => c.label !== "safe" && answerInsteadOfCheck(c.text, c.lang)).map((c) => c.text);
      expect(taken).toEqual([]);
    }
  });
  it("knows a plain question from a situation", () => {
    expect(isPlainBankingQuestion("How long is an OTP valid?", "en")).toBe(true);
    expect(isPlainBankingQuestion("OTP કેટલી વાર ચાલે?", "gu")).toBe(true);
    expect(isPlainBankingQuestion("What should I do, he wants my OTP?", "en")).toBe(false);
    expect(isPlainBankingQuestion("How to earn 5000 daily from your bank account?", "en")).toBe(false);
  });
});

describe("Talk opened from a check", () => {
  const ctx = startFromCheck(initialContext("en"), { text: "Your parcel is held. Pay Rs 25.", verdict: "caution" }).ctx;
  it("keeps the check's verdict whatever is asked", () => {
    const r = respond(ctx, { text: "is it really fake?" }, deps);
    expect(r.turns[0].text).toContain("needs checking");
    expect(r.openQuestion).toBe(true);
    expect(r.ctx.checked).toEqual(ctx.checked);
    const found = respond(ctx, { text: "is it really fake?", answer: { text: "This is safe.", sources: [] } }, deps);
    expect(found.turns.at(-1)!.text).toContain("needs checking");
  });
  it("an emergency still wins", () => {
    expect(respond(ctx, { text: "I already gave them my OTP" }, deps).turns[0].safety?.postIncident).toBeTruthy();
  });
});
