// People answer in their own words, or are only chatting. The AI opinions here are written by hand: they show what the
// engine does with one, not how well a real model understands.
import { describe, expect, it } from "vitest";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { answerTeachBack, initialContext, lessonContext, respond, startLesson, startRevision, type ConvContext } from "./conversation";
import type { LlmPointGrade } from "./grader";

const deps = { dueIds: [] };
const asked = (lang: "en" | "gu" = "en"): ConvContext =>
  respond(startLesson(initialContext(lang), "otp").ctx, { text: lang === "en" ? "ask me a question" : "પ્રશ્ન પૂછો" }, deps).ctx;
const idea = (pointId: string, evidence: string, more: Partial<LlmPointGrade> = {}): LlmPointGrade => ({ pointId, covered: evidence !== "", contradicted: false, evidence, ...more });
const NOBODY = { text: "Nobody, not even my wife", llmGrade: [idea("never-share", "Nobody, not even my wife"), idea("purpose", "")], reaction: "Not even your wife, that is very careful of you." };

describe("a lesson answer in their own words", () => {
  it("the rules ask for the AI's reading, and credit what it can quote", () => {
    expect(respond(asked(), { text: NOBODY.text }, deps).gradable).toBe(true);
    const r = respond(asked(), NOBODY, deps);
    expect(r.turns[0]).toMatchObject({ text: NOBODY.reaction, aiWritten: true });
    expect(r.turns[1].evaluation).toMatchObject({ verdict: "partial" });
    expect(r.turns[1].text).not.toContain("for your eyes only"); // they said that already
  });
  it("the next question is about what they have not said yet", () => {
    const r = respond(asked(), NOBODY, deps);
    expect(r.ctx.question?.pointIds).toEqual(["purpose"]);
    const done = respond(r.ctx, { text: "to be sure it is me who is paying", llmGrade: [idea("purpose", "sure it is me who is paying")], reaction: "Yes, so the bank knows it is you." }, deps);
    expect(done.effects[0]).toMatchObject({ type: "teachBack", verdict: "understood" });
    expect(done.turns[0].text).toBe("Yes, so the bank knows it is you.");
  });
  it("Gujarati answers with ના in them are read too", () => {
    expect(respond(asked("gu"), { text: "કોઈનેય ના કહું" }, deps).gradable).toBe(true);
    const r = respond(asked("gu"), { text: "કોઈનેય ના કહું", llmGrade: [idea("never-share", "કોઈનેય ના કહું")] }, deps);
    expect(r.turns.find((t) => t.evaluation)?.evaluation?.covered.map((p) => p.id)).toContain("never-share");
  });
  it("sending money is not handing over the secret", () => {
    const says = (text: string) => respond(asked("gu"), { text }, deps).turns.find((t) => t.evaluation)?.evaluation?.misconceptions.length;
    expect(says("બેંકને ખબર પડે કે હું જ પૈસા મોકલું છું")).toBe(0);
    expect(says("બેંકને જ OTP મોકલું છું")).toBeGreaterThan(0);
  });
  it("an unsafe answer gets the correction, whatever the AI says", () => {
    const text = "I give the OTP to the bank manager when he calls";
    expect(respond(asked(), { text }, deps).gradable).toBeUndefined();
    const r = respond(asked(), { text, llmGrade: [idea("never-share", "give the OTP")], reaction: "Wonderful!" }, deps);
    expect(r.turns.some((t) => t.aiWritten)).toBe(false);
    expect(r.effects[0]).toMatchObject({ verdict: "not_yet" });
  });
  it("praise is dropped when the rules did not accept what the AI praised", () => {
    const r = respond(asked(), { text: "the blue one with flowers", llmGrade: [idea("never-share", "I tell nobody")], reaction: "Exactly right!" }, deps);
    expect(r.turns.some((t) => t.aiWritten)).toBe(false);
  });
  it("neither yes nor no to the yes/no check", () => {
    const check = respond(asked(), { text: "maybe never share it with anyone" }, deps);
    expect(check.ctx.followUp).toBeDefined();
    expect(respond(check.ctx, { text: "No" }, deps).gradable).toBeUndefined();
    const text = "I would put the phone down";
    expect(respond(check.ctx, { text }, deps).gradable).toBe(true);
    const r = respond(check.ctx, { text, llmGrade: [idea("never-share", "put the phone down")] }, deps);
    expect(r.turns.find((t) => t.evaluation)?.evaluation?.covered.map((p) => p.id)).toContain("never-share");
  });
  it("works the same in revision and on the lesson page", () => {
    const rev = startRevision(initialContext("en"), ["otp"]).ctx;
    expect(respond(rev, NOBODY, deps).effects[0]).toMatchObject({ type: "recall", passed: true });
    const page = lessonContext("en", "otp");
    expect(answerTeachBack(page, NOBODY.text).gradable).toBe(true);
    expect(answerTeachBack(page, NOBODY.text, undefined, null, NOBODY).turns[0].text).toBe(NOBODY.reaction);
  });
});

describe("before any question was asked, nothing is marked", () => {
  const start = (lang: "en" | "gu") => startLesson(initialContext(lang), "otp").ctx;
  it.each([["en", "my neighbour lost money like this"], ["en", "hmm interesting"], ["gu", "મારા પાડોશીના પૈસા આમ જ ગયા"]] as const)("%s: %s", (lang, text) => {
    const r = respond(start(lang), { text }, deps);
    expect(r.effects).toEqual([]);
    expect(r.openQuestion).toBe(true);
    expect(r.turns[0].text).toContain(CONVERSATION_STRINGS[lang].wantExample);
    const ai = { text: "I am sorry to hear that. It happens to many careful people.", sources: [], ai: true as const };
    if (lang === "en") expect(respond(start(lang), { text, answer: ai }, deps).turns[0].text).toBe(ai.text);
  });
  it.each([["en", "go on then"], ["en", "tell me more about it"], ["en", "yes please"], ["gu", "હા બોલો ને"], ["gu", "કહો ને"]] as const)("%s: %s means yes", (lang, text) => {
    expect(respond(start(lang), { text }, deps).effects).toEqual([{ type: "levelSeen", conceptId: "otp", style: "analogy" }]);
  });
  it.each([["en", "I already know this"], ["gu", "આ તો મને ખબર છે"]] as const)("%s: %s goes to the question", (lang, text) => {
    expect(respond(start(lang), { text }, deps).turns[0].kind).toBe("question");
  });
  it("something dangerous is still corrected at once", () => {
    const r = respond(start("en"), { text: "I always give my OTP to my son" }, deps);
    expect(r.effects[0]).toMatchObject({ type: "teachBack", verdict: "not_yet" });
  });
});
