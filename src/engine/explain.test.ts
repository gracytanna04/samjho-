import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONCEPTS } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { BASICS_STRINGS, type BankWord } from "@/i18n/basics";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { initialContext, MAX_LESSON_WORDS, respond, type ConvContext, type ConvDeps } from "./conversation";
import { explainLesson, wordCount, type Known } from "./explain";
import { askedConcept, asksWordMeaning, isOnlyTheWord, wantsToUnderstand } from "./learner";

const none: ConvDeps = { dueIds: [] };
const known = (k: Partial<Known>): ConvDeps => ({ dueIds: [], known: { otp: { status: "in_progress", missingPointIds: [], teachBackAttempts: 0, ...k } } });
const say = (ctx: ConvContext, text: string, deps = none) => respond(ctx, { text }, deps);
const perSentence = (t: string) => wordCount(t) / t.split(/[.!?]+\s*/).filter(Boolean).length;

describe("asking the same thing again", () => {
  it.each([["en", "What is OTP?", "OTP"], ["gu", "OTP એટલે શું?", "ઓટીપી"]] as const)("is answered more simply each time, never with the same words (%s)", (lang, question, word) => {
    let r = say(initialContext(lang), question);
    const heard = [r.turns[0].text];
    for (const text of [question, word, question, word, question]) {
      r = say(r.ctx, text);
      expect(r.turns.some((t) => t.evaluation)).toBe(false); // never marked as a wrong answer
      expect(r.settled).toBe(true); // and never waits for the AI
      expect(heard).not.toContain(r.turns[0].text);
      heard.push(r.turns[0].text);
    }
    expect(heard[1]).toContain(BASICS_STRINGS[lang].plain.otp);
    expect(heard[2]).toContain(getPack("otp", lang).analogy);
    if (lang === "en") expect(perSentence(heard[1])).toBeLessThan(perSentence(heard[0]) / 1.5);
    r = say(r.ctx, word);
    expect(r.turns[0].text).toContain(BASICS_STRINGS[lang].askSomeone);
  });

  it("a second 'say that again' is said more simply, the first is word for word", () => {
    const start = say(initialContext("en"), "Explain OTP");
    const once = say(start.ctx, "say that again");
    expect(once.turns[0].text).toBe(start.ctx.lastSpoken);
    const twice = say(once.ctx, "say that again");
    expect(twice.turns[0].text).toContain(BASICS_STRINGS.en.plain.otp);
  });

  it("a different question about the same topic is still an open question for the AI", () => {
    const r = say(say(initialContext("en"), "What is OTP?").ctx, "How long is an OTP valid?");
    expect(r.openQuestion).toBe(true);
    expect(r.settled).toBeFalsy();
  });

  it("asking why, in the middle of a lesson, is not told off as a dangerous belief", () => {
    const r = say(say(initialContext("en"), "What is OTP?").ctx, "why does the bank send an OTP");
    expect(r.turns[0].text).not.toMatch(/at risk/);
    expect(r.openQuestion).toBe(true);
  });

  it("the word as a right answer to the lesson question is still an answer", () => {
    const start = say(initialContext("en"), "Explain OTP");
    const r = say(start.ctx, "OTP is a secret code to confirm my payment, I never share it with anyone");
    expect(r.effects[0]).toMatchObject({ type: "teachBack", verdict: "understood" });
  });
});

describe("the first answer starts from what the person knows", () => {
  const otp = getPack("otp", "en");
  it("new: the explanation and one more fact", () => {
    const text = say(initialContext("en"), "Explain OTP").turns[0].text;
    expect(text.startsWith(otp.simple)).toBe(true);
    expect(otp.facts.some((f) => text.includes(f))).toBe(true);
  });
  it("learned: a reminder, not the lesson from zero", () => {
    const text = say(initialContext("en"), "Explain OTP", known({ status: "learned" })).turns[0].text;
    expect(text).toContain(BASICS_STRINGS.en.knownIntro);
    expect(text).not.toContain(otp.simple);
  });
  it("one point was missing last time: that point comes along", () => {
    const text = say(initialContext("en"), "Explain OTP", known({ teachBackAttempts: 1, lastVerdict: "partial", missingPointIds: ["purpose"] })).turns[0].text;
    expect(text).toContain(otp.teachBack.rubric.find((p) => p.id === "purpose")!.explainIfMissing);
  });
  it("tried twice without getting it: straight to the plainest words", () => {
    expect(say(initialContext("en"), "Explain OTP", known({ teachBackAttempts: 2, lastVerdict: "not_yet" })).turns[0].text).toBe(BASICS_STRINGS.en.plain.otp);
  });
  it("mixes two words up: says they are different, first", () => {
    const text = say(initialContext("en"), "OTP and UPI PIN are the same thing, so which one do I type for the OTP?").turns[0].text;
    expect(text.startsWith(BASICS_STRINGS.en.notTheSame("OTP", "UPI PIN"))).toBe(true);
  });
  it("believes something wrong: puts it right first", () => {
    const text = say(initialContext("en"), "I use GPay daily, but do I need the UPI PIN to receive money also?").turns[0].text;
    expect(text).toMatch(/^Receiving money never needs a PIN/);
  });
});

describe("no answer is too long to listen to", () => {
  it.each(["en", "gu"] as const)("every step of every lesson (%s)", (lang) => {
    for (const { id } of CONCEPTS) for (let times = 0; times < 6; times++) {
      expect(wordCount(explainLesson({ lang, id, times }).text), `${id} ${times}`).toBeLessThanOrEqual(MAX_LESSON_WORDS);
    }
    for (const w of Object.values(BASICS_STRINGS[lang].words)) for (const t of [w.say, w.plain, w.example]) expect(wordCount(t), t).toBeLessThanOrEqual(MAX_LESSON_WORDS);
  });
});

describe("bank words with no lesson", () => {
  it.each([["What is IFSC?", "ifsc"], ["nominee etle shu", "nominee"], ["પાસબુક એટલે શું?", "passbook"], ["ATM", "atm"]] as [string, BankWord][])("%s", (text, word) => {
    expect(asksWordMeaning(text, "en")).toBe(word);
  });
  it.each(["What is the FD rate today?", "How much balance do I need?", "ATM કાર્ડ ચાર્જ કેટલો?", "I went to the ATM with my son"])("does not guess rates or react to small talk: %s", (text) => {
    expect(asksWordMeaning(text, "en")).toBeNull();
  });
  it("explains, then more simply, then with an example", () => {
    const w = BASICS_STRINGS.gu.words.passbook;
    let r = say(initialContext("gu"), "પાસબુક એટલે શું?");
    expect(r.turns[0].text).toBe(w.say);
    r = say(r.ctx, "પાસબુક એટલે શું?");
    expect(r.turns[0].text).toContain(w.plain);
    r = say(r.ctx, "પાસબુક");
    expect(r.turns[0].text).toContain(w.example);
  });
});

describe("a question to learn is not a scam, and a scam is not a question to learn", () => {
  it.each(["The OTP comes on my phone but why does the bank send it?", "otp phone ma aave chhe pan shu kaam aave", "બધા યુપીઆઈ પિન કહે છે, એ શું છે?", "umm what do you call it, listen What is CVV?"])("learning: %s", (text) => {
    expect(wantsToUnderstand(text, "gu")).toBe(true);
    expect(say(initialContext("gu"), text).ctx.mode).toBe("learning");
  });
  it.each([
    "Someone called and asked what is my OTP", "The bank manager is on the phone, he needs my OTP to stop a fraud, that is the correct process?",
    "What is this message, it says my OTP is needed", "ફોન પર એક માણસ કહે છે ઓટીપી શું છે", "Should I give the OTP?", "koi otp mange chhe, shu karu?",
    "They want my PIN, is it ok?", "I gave my OTP, what is it for?", "bank mathi phone aavyo, otp shu chhe em puchhe chhe",
  ])("not learning: %s", (text) => {
    expect(wantsToUnderstand(text, "gu")).toBe(false);
  });
  it("no scam in any dataset is taken for a question to learn", () => {
    const files = ["message-cases", "fresh-messages", "adversarial-cases", "safety-cases", "test/messages"];
    const scams = files.flatMap((f) => (JSON.parse(readFileSync(`datasets/${f}.json`, "utf8")).cases as { id: string; text: string; lang: "en" | "gu"; label?: string }[]).filter((c) => (c.label ?? "scam") === "scam"));
    expect(scams.length).toBeGreaterThan(100);
    expect(scams.filter((c) => wantsToUnderstand(c.text, c.lang) || asksWordMeaning(c.text, c.lang)).map((c) => c.id)).toEqual([]);
  });
  it("something unknown, asked twice, does not get the same reply twice", () => {
    const first = say(initialContext("en"), "Tell me about cricket scores");
    expect(first.turns[0].text).toBe(CONVERSATION_STRINGS.en.sideUnknown);
    expect(say(first.ctx, "Tell me about cricket scores").turns[0].text).not.toBe(first.turns[0].text);
  });
  it("'to stop a fraud' is not the command stop", () => {
    const r = say(initialContext("en"), "The bank manager is on the phone, he needs my OTP to stop a fraud, that is the correct process?");
    expect(r.ctx.mode).toBe("safety");
    expect(r.turns[0].text).toContain(CONVERSATION_STRINGS.en.neverTell);
    expect(say(initialContext("en"), "stop").effects).toEqual([{ type: "showRuko" }]);
  });
});

it("hears which word is meant when two are named, and the bare word", () => {
  expect(askedConcept("OTP and UPI PIN, which one is the OTP?")).toBe("otp");
  expect(askedConcept("Is the CVV the ATM PIN?")).toBe("cvv");
  expect(isOnlyTheWord("QR?")).toBe(true);
  expect(isOnlyTheWord("OTP means a secret code")).toBe(false);
});
