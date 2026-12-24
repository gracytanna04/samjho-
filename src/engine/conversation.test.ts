import { describe, expect, it } from "vitest";
import { getPack, PACKS } from "@/content/packs";
import type { ConceptId } from "@/content/concepts";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import {
  detectCommand,
  greet,
  initialContext,
  respond,
  startLesson,
  startRevision,
  startSafety,
  correctSafety,
  lessonContext,
  answerTeachBack,
  MAX_LESSON_WORDS,
  type ConvContext,
} from "./conversation";

const noDue = { dueIds: [] as never[] };
const gu = () => initialContext("gu");
const en = () => initialContext("en");

describe("detectCommand", () => {
  it.each([
    ["ફરી કહો", "repeat"],
    ["fari samjavo", "repeat"],
    ["say that again", "repeat"],
    ["એક ઉદાહરણ આપો", "example"],
    ["give me an example", "example"],
    ["મને વાર્તા કહો", "story"],
    ["tell me a story", "story"],
    ["મને પ્રશ્ન પૂછો", "ask_question"],
    ["ask me a question", "ask_question"],
    ["સમજાયું નહીં", "dont_understand"],
    ["samjayu nahi", "dont_understand"],
    ["I don't understand", "dont_understand"],
    ["રુકો", "stop"],
    ["revision karvu che", "revise"],
    ["હા", "yes"],
    ["haan", "yes"],
    ["ના", "no"],
    ["no thanks", "no"],
    ["help", "help"],
  ])("%s → %s", (text, expected) => {
    expect(detectCommand(text)).toBe(expected);
  });

  it("does not match short words inside longer words", () => {
    expect(detectCommand("નાનો પ્રશ્ન")).toBeNull();
    expect(detectCommand("I know the answer")).toBeNull();
    expect(detectCommand("have a nice day")).toBeNull();
  });

  it("prefers 'don't understand' over 'no'", () => {
    expect(detectCommand("ના, સમજાયું નહીં")).toBe("dont_understand");
  });
});

describe("Gujarati OTP lesson", () => {
  const pack = getPack("otp", "gu");

  // P1.1 (30 Nov 2026 audit): one idea per turn. Previously this test expected simple + analogy + story +
  // question in one go (about 120 words). Now: simple, then "Want an example?".
  it("starts with the simple explanation, then offers an example (one idea per turn)", () => {
    const r = respond(gu(), { text: "મને OTP સમજાવો" }, noDue);
    expect(r.turns).toHaveLength(2);
    expect(r.turns[0].text.startsWith(pack.simple)).toBe(true);
    expect(r.turns[1].text).toBe(CONVERSATION_STRINGS.gu.wantExample);
    expect(r.effects).toEqual([{ type: "levelSeen", conceptId: "otp", style: "simple" }]);
    expect(r.ctx.mode).toBe("learning");
    expect(r.ctx.step).toBe("offer_example");
  });

  it("'yes' to the example gives the analogy, then the check question", () => {
    let r = respond(gu(), { text: "મને OTP સમજાવો" }, noDue);
    r = respond(r.ctx, { text: "હા" }, noDue);
    expect(r.turns[0].text).toContain(pack.analogy);
    expect(r.turns.at(-1)?.kind).toBe("question");
    expect(r.turns.at(-1)?.text).toContain(pack.teachBack.question);
    expect(r.effects).toEqual([{ type: "levelSeen", conceptId: "otp", style: "analogy" }]);
    expect(r.ctx.step).toBe("teachback");
  });

  it("'no' to the example goes straight to the check question", () => {
    let r = respond(en(), { text: "Explain OTP" }, noDue);
    r = respond(r.ctx, { text: "no" }, noDue);
    expect(r.turns).toHaveLength(1);
    expect(r.turns[0].kind).toBe("question");
    expect(r.turns[0].text).toContain(getPack("otp", "en").teachBack.question);
  });

  it.each(["gu", "en"] as const)("no lesson turn is over about 50 words (%s, every topic)", (lang) => {
    const words = (r: ReturnType<typeof respond>) => r.turns.map((t) => t.text).join(" ").split(/\s+/).filter(Boolean).length;
    const c0 = lang === "gu" ? gu() : en();
    const yes = lang === "gu" ? "હા" : "yes";
    for (const id of Object.keys(PACKS) as ConceptId[]) {
      const start = startLesson(c0, id);
      expect(words(start), `${id} start`).toBeLessThanOrEqual(MAX_LESSON_WORDS);
      const ex = respond(start.ctx, { text: yes }, noDue);
      expect(words(ex), `${id} example`).toBeLessThanOrEqual(MAX_LESSON_WORDS);
      const q = ex.ctx.step === "offer_question" ? respond(ex.ctx, { text: yes }, noDue) : ex;
      expect(q.turns.at(-1)?.kind, `${id} reaches the question`).toBe("question");
      expect(words(q), `${id} question`).toBeLessThanOrEqual(MAX_LESSON_WORDS);
      for (const cmd of lang === "gu" ? ["મને વાર્તા કહો", "ઉદાહરણ આપો", "samjayu nahi"] : ["tell me a story", "give an example", "I don't understand"]) {
        expect(words(respond(q.ctx, { text: cmd }, noDue)), `${id} ${cmd}`).toBeLessThanOrEqual(MAX_LESSON_WORDS);
      }
    }
  });

  it("romanised and question forms also start a lesson", () => {
    expect(respond(gu(), { text: "Mane OTP samjavo" }, noDue).ctx.conceptId).toBe("otp");
    expect(respond(gu(), { text: "OTP એટલે શું?" }, noDue).ctx.mode).toBe("learning");
  });

  it("wrong answer → correction and a different question, then a good answer completes", () => {
    let r = respond(gu(), { text: "મને OTP સમજાવો" }, noDue);
    r = respond(r.ctx, { text: pack.teachBack.examples.wrong[0] }, noDue);
    const fb = r.turns[0];
    expect(fb.kind).toBe("feedback");
    expect(fb.text).toContain(pack.teachBack.misconceptions[0].correction);
    expect(r.turns[1].text).toContain(pack.recall[0].question);
    expect(r.turns[1].text).not.toContain(pack.teachBack.question);
    expect(r.effects[0]).toMatchObject({ type: "teachBack", conceptId: "otp", misconceptionIds: ["share-with-bank"] });
    expect(r.ctx.attempt).toBe(1);

    r = respond(r.ctx, { text: pack.recall[0].modelAnswer }, noDue);
    expect(r.effects).toEqual([
      // Only the simple explanation was heard before answering (P1.1: was "analogy" when every level was read out).
      expect.objectContaining({ type: "teachBack", conceptId: "otp", verdict: "understood", lastStyle: "simple" }),
    ]);
    expect(r.turns[0].text).toContain(CONVERSATION_STRINGS.gu.lessonDone(pack.title));
    expect(r.ctx.mode).toBe("idle");
  });

  it("a good first answer is understood immediately", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: pack.teachBack.examples.good[0] }, noDue);
    expect(r.effects[0]).toMatchObject({ verdict: "understood" });
  });

  it("partial answer names what was right and explains the missing point", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: pack.teachBack.examples.partial[0] }, noDue);
    expect(r.effects[0]).toMatchObject({ verdict: "partial" });
    expect(r.turns[0].text).toContain(CONVERSATION_STRINGS.gu.rightPart);
    expect(r.turns[0].text).toContain(pack.teachBack.rubric[0].explainIfMissing);
  });

  it("feedback openers vary between attempts", () => {
    let r = respond(startLesson(gu(), "otp").ctx, { text: "પ્રશ્ન પૂછો" }, noDue);
    r = respond(r.ctx, { text: "કંઈક બીજું જ" }, noDue);
    const first = r.turns[0].text;
    r = respond(r.ctx, { text: "ખબર નથી કંઈ" }, noDue);
    expect(r.turns[0].text).not.toBe(first);
  });

  it("story command tells the story, then asks or offers the question (one idea per turn)", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "મને વાર્તા કહો" }, noDue);
    expect(r.turns[0].text).toContain(pack.story);
    // P1.1: story + question is over ~50 words, so the question is offered instead of asked (was: turns[1] is the question).
    expect(r.turns[1].text === CONVERSATION_STRINGS.gu.readyForQuestion || r.turns[1].kind === "question").toBe(true);
    expect(r.effects).toEqual([{ type: "levelSeen", conceptId: "otp", style: "story" }]);
    expect(r.ctx.lastStyle).toBe("story");
  });

  it("example command gives the everyday example, then another one", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "ઉદાહરણ આપો" }, noDue);
    expect(r.turns[0].text).toContain(pack.analogy);
    r = respond(r.ctx, { text: "બીજું ઉદાહરણ" }, noDue);
    expect(r.turns[0].text).toContain(pack.alternatives[0]);
  });

  it("repeat says the last thing again", () => {
    const start = startLesson(gu(), "otp");
    const r = respond(start.ctx, { text: "ફરી કહો" }, noDue);
    expect(r.turns[0].text).toBe(start.ctx.lastSpoken);
  });

  it("don't understand gives a simpler explanation and re-asks", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "samjayu nahi" }, noDue);
    expect(r.turns[0].text).toContain(CONVERSATION_STRINGS.gu.simplerIntro);
    expect(r.turns.at(-1)?.kind).toBe("question");
    expect(r.effects).toEqual([{ type: "levelSeen", conceptId: "otp", style: "alternative" }, { type: "signal", signal: "dont_understand" }]);
  });

  it("ask me a question repeats the current question", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "મને પ્રશ્ન પૂછો" }, noDue);
    expect(r.turns[0].text).toContain(pack.teachBack.question);
    expect(r.effects).toEqual([]);
  });

  it("an answer containing 'ના' is still treated as an answer", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "ના, OTP ક્યારેય કોઈને ન આપવો, તે પેમેન્ટની ખાતરી માટે છે" }, noDue);
    expect(r.effects[0]).toMatchObject({ type: "teachBack", verdict: "understood" });
  });

  it("stop during a lesson shows RUKO", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "રુકો" }, noDue);
    expect(r.effects).toEqual([{ type: "showRuko" }]);
  });

  it("switches topic mid-lesson", () => {
    let r = startLesson(gu(), "otp");
    r = respond(r.ctx, { text: "hve KYC samjavo" }, noDue);
    expect(r.ctx.conceptId).toBe("kyc");
    expect(r.turns[0].text.startsWith(getPack("kyc", "gu").simple)).toBe(true);
  });

  it("gives up gracefully after several failed attempts", () => {
    let r = respond(startLesson(gu(), "otp").ctx, { text: "પ્રશ્ન પૂછો" }, noDue);
    for (let i = 0; i < 4; i++) r = respond(r.ctx, { text: "ખબર નથી કંઈ" }, noDue);
    expect(r.ctx.mode).toBe("idle");
    expect(r.effects[0]).toMatchObject({ type: "teachBack", verdict: "not_yet" });
  });
});

describe("English lesson", () => {
  it("runs in English", () => {
    const pack = getPack("upi-pin", "en");
    let r = respond(en(), { text: "Explain UPI PIN" }, noDue);
    expect(r.turns[0].text.startsWith(pack.simple)).toBe(true);
    r = respond(r.ctx, { text: pack.teachBack.examples.good[0] }, noDue);
    expect(r.effects[0]).toMatchObject({ verdict: "understood", conceptId: "upi-pin" });
  });
});

describe("revision", () => {
  it("passing records a recall and moves on", () => {
    const otp = getPack("otp", "gu");
    const upi = getPack("upi-pin", "gu");
    let r = startRevision(gu(), ["otp", "upi-pin"]);
    expect(r.turns.at(-1)?.text).toContain(otp.recall[0].question);
    r = respond(r.ctx, { text: otp.recall[0].modelAnswer }, noDue);
    expect(r.effects).toEqual([{ type: "recall", conceptId: "otp", passed: true }]);
    expect(r.turns.at(-1)?.text).toContain(upi.recall[0].question);
    r = respond(r.ctx, { text: upi.recall[0].modelAnswer }, noDue);
    expect(r.effects).toEqual([{ type: "recall", conceptId: "upi-pin", passed: true }]);
    expect(r.turns.at(-1)?.text).toBe(CONVERSATION_STRINGS.gu.revisionDone);
    expect(r.ctx.mode).toBe("idle");
  });

  it("failing records once, re-explains, asks a practice question without a second record", () => {
    const otp = getPack("otp", "gu");
    let r = startRevision(gu(), ["otp"]);
    r = respond(r.ctx, { text: "બેંકનો માણસ માંગે તો કહી શકાય" }, noDue);
    expect(r.effects).toEqual([{ type: "recall", conceptId: "otp", passed: false }]);
    expect(r.turns[0].text).toContain(otp.simple);
    expect(r.turns[1].text).toContain(otp.recall[1].question);
    expect(r.ctx.revisionFailedOnce).toBe(true);
    r = respond(r.ctx, { text: otp.recall[1].modelAnswer }, noDue);
    expect(r.effects).toEqual([]);
    expect(r.turns[0].text).toBe(CONVERSATION_STRINGS.gu.practiceFeedbackGood);
    expect(r.ctx.mode).toBe("idle");
  });

  it("nothing due", () => {
    const r = respond(gu(), { text: "revision" }, noDue);
    expect(r.turns[0].text).toBe(CONVERSATION_STRINGS.gu.nothingDue);
    expect(r.ctx.mode).toBe("idle");
  });

  it("greeting offers a due revision and 'હા' starts it", () => {
    const g = greet(gu(), { dueIds: ["upi-pin"] });
    expect(g.turns[0].text).toBe("નમસ્તે! આજે આપણે UPI PIN વિશે ફરી એક નાનો પ્રશ્ન કરીએ?");
    expect(g.ctx.pendingConfirm).toBe("revision");
    const r = respond(g.ctx, { text: "હા" }, { dueIds: ["upi-pin"] });
    expect(r.ctx.mode).toBe("revision");
    expect(r.ctx.conceptId).toBe("upi-pin");
  });

  it("greeting without due items shows help; 'no' declines revision", () => {
    expect(greet(gu(), { dueIds: [] }).turns.at(-1)?.kind).toBe("help");
    const g = greet(en(), { dueIds: ["otp"] });
    const r = respond(g.ctx, { text: "no" }, { dueIds: ["otp"] });
    expect(r.ctx.mode).toBe("idle");
    expect(r.ctx.pendingConfirm).toBeUndefined();
  });
});

describe("safety by voice", () => {
  const yes = (r: ReturnType<typeof respond>, word = "હા") => respond(r.ctx, { text: word }, noDue);

  it("reads back the facts before any guidance (never guesses)", () => {
    const r = respond(gu(), { text: "કોઈએ ફોન કરીને બેંકમાંથી બોલું છું કહી OTP માંગ્યો." }, noDue);
    const t = r.turns.at(-1)!;
    expect(t.kind).toBe("confirm");
    expect(t.readback).toBe(true);
    expect(t.text).toContain(CONVERSATION_STRINGS.gu.readbackIntro);
    expect(r.turns.some((x) => x.kind === "safety")).toBe(false);
    expect(r.ctx.pendingConfirm).toBe("safety");
  });

  it("high-risk Gujarati situation: yes → spoken steps with reporting", () => {
    const r = yes(respond(gu(), { text: "કોઈએ ફોન કરીને બેંકમાંથી બોલું છું કહી OTP માંગ્યો." }, noDue));
    const t = r.turns[0];
    expect(t.kind).toBe("safety");
    expect(t.safety?.level).toBe("high_risk");
    expect(t.text).toContain("પહેલું");
    expect(t.text).toContain("બીજું");
    expect(t.text).toContain("1930");
    expect(t.text).toContain("cybercrime.gov.in");
    expect(r.effects).toEqual([]);
    expect(r.ctx.mode).toBe("idle");
  });

  it("high-risk English situation", () => {
    const rb = respond(en(), { text: "Customer care asked me to install the AnyDesk app." }, noDue);
    expect(rb.turns.at(-1)?.text).toContain("You told me that");
    const r = yes(rb, "yes");
    expect(r.turns[0].safety?.level).toBe("high_risk");
    expect(r.turns[0].text).toContain("First,");
    expect(r.turns[0].text).toContain("1930");
  });

  it("'no' clears the description and asks again", () => {
    const rb = respond(en(), { text: "Someone asked for my OTP on the phone" }, noDue);
    const r = respond(rb.ctx, { text: "no" }, noDue);
    expect(r.ctx.mode).toBe("safety");
    expect(r.ctx.safetyText).toBe("");
    expect(r.turns[0].text).toBe(CONVERSATION_STRINGS.en.readbackRetry);
  });

  it("a correction is added and read back again; read-back happens at most twice", () => {
    let r = respond(en(), { text: "Someone asked for my OTP on the phone" }, noDue);
    r = respond(r.ctx, { text: "they also asked me to install an app" }, noDue);
    expect(r.turns.at(-1)?.readback).toBe(true);
    r = respond(r.ctx, { text: "and they said my account will be blocked today" }, noDue);
    expect(r.turns.some((t) => t.kind === "safety")).toBe(true);
  });

  it("correctSafety (Fix button) replaces the description", () => {
    const rb = respond(en(), { text: "Someone asked for my OTP on the phone" }, noDue);
    const r = correctSafety(rb.ctx, "I went to my bank branch for KYC");
    const last = r.turns.at(-1)!;
    expect(r.ctx.safetyText).not.toContain("OTP");
    expect(last.kind === "safety" || last.readback === true || last.kind === "help").toBe(true);
  });

  it("unclear → clarifying question → more detail → read-back → guidance", () => {
    let r = respond(gu(), { text: "મને એક ફોન આવ્યો" }, noDue);
    expect(r.ctx.mode).toBe("safety");
    expect(r.turns.at(-1)?.kind).toBe("question");
    expect(r.ctx.safetyClarifyCount).toBe(1);
    r = respond(r.ctx, { text: "તેમણે મારો OTP માંગ્યો" }, noDue);
    expect(r.turns.at(-1)?.readback).toBe(true);
    r = yes(r);
    expect(r.turns[0].safety?.level).toBe("high_risk");
    expect(r.ctx.mode).toBe("idle");
  });

  it("asks at most two clarifying questions", () => {
    let r = startSafety(en());
    r = respond(r.ctx, { text: "someone called me" }, noDue);
    r = respond(r.ctx, { text: "I am not sure" }, noDue);
    r = respond(r.ctx, { text: "nothing more" }, noDue);
    if (r.turns.at(-1)?.readback) r = yes(r, "yes");
    expect(r.turns[0].kind).toBe("safety");
    expect(r.ctx.mode).toBe("idle");
  });

  it("redacts secrets and never echoes them", () => {
    // Audit Task 2: "…, I said it" is now (correctly) an OTP already shared, which skips the read-back,
    // so the read-back path is tested without it and the incident path is checked separately below.
    const rb = respond(en(), { text: "The caller asked for my OTP 482913" }, noDue);
    expect(rb.turns[0].text).toContain(CONVERSATION_STRINGS.en.redactedNote);
    const r = yes(rb, "yes");
    const all = [...rb.turns, ...r.turns].map((t) => t.text).join(" ") + JSON.stringify(r.ctx) + JSON.stringify(rb.ctx);
    expect(all).not.toContain("482913");
    expect(r.turns[0].safety?.redactedText).not.toContain("482913");
    const shared = respond(en(), { text: "The caller asked for my OTP 482913, I said it" }, noDue);
    expect(shared.turns[0].safety?.postIncident).toBe("secret_shared");
    expect(shared.turns.map((t) => t.text).join(" ") + JSON.stringify(shared.ctx)).not.toContain("482913");
  });

  it("stop in safety mode shows RUKO", () => {
    const s = startSafety(gu());
    const r = respond(s.ctx, { text: "stop" }, noDue);
    expect(r.effects).toEqual([{ type: "showRuko" }]);
  });
});

describe("robustness", () => {
  it("low confidence asks to repeat and keeps the context unchanged", () => {
    const start = startLesson(gu(), "otp");
    const r = respond(start.ctx, { text: "OTP ક્યારેય ન આપવો", lowConfidence: true }, noDue);
    expect(r.ctx).toBe(start.ctx);
    expect(r.turns[0].text).toBe(CONVERSATION_STRINGS.gu.lowConfidence);
    expect(r.effects).toEqual([{ type: "signal", signal: "retry" }]);
  });

  it("near-empty input asks to repeat", () => {
    const ctx: ConvContext = gu();
    const r = respond(ctx, { text: " ક " }, noDue);
    expect(r.ctx).toBe(ctx);
  });

  it("unknown input in idle gives help", () => {
    const r = respond(gu(), { text: "આજે હવામાન કેવું છે" }, noDue);
    expect(r.turns[0].kind).toBe("help");
  });

  it("out-of-scope question sends the person to their bank, and names the topics when asked again (P1.2)", () => {
    let r = respond(en(), { text: "How do I get a new cheque book?" }, noDue);
    expect(r.turns[0].kind).toBe("help");
    expect(r.turns[0].text).toMatch(/I don't know the answer. Please ask your bank/);
    r = respond(r.ctx, { text: "How do I get a new cheque book?" }, noDue);
    expect(r.turns[0].text).toMatch(/^I only know these topics: /);
    expect(r.turns[0].text).toContain("OTP");
    expect(r.turns[0].text).toContain("please ask your bank using the number on your passbook or card");
    const g = respond(gu(), { text: "આજે હવામાન કેવું છે" }, noDue);
    expect(g.turns[0].text).toContain("પાસબુક");
  });

  it("asking 'what can you do' still gives the help line, not the out-of-scope line", () => {
    const r = respond(en(), { text: "what can you do" }, noDue);
    expect(r.turns[0].text).not.toMatch(/I only know these topics/);
  });
});

describe("optional language-model hints", () => {
  const h = (o: Partial<import("./hint").UnderstandingHint>) => ({ intent: "unknown" as const, safetySignals: [], needsClarification: false, ...o });
  it("starts a lesson the keywords missed", () => {
    const r = respond(gu(), { text: "પેલો છ આંકડાવાળો મેસેજ શું હોય?", hint: h({ intent: "learn", conceptId: "otp" }) }, noDue);
    expect(r.ctx.mode).toBe("learning");
    expect(r.ctx.conceptId).toBe("otp");
  });
  it("applies a command the keywords missed", () => {
    const start = startLesson(en(), "otp");
    const r = respond(start.ctx, { text: "could you put it in a little tale", hint: h({ intent: "command", command: "story" }) }, noDue);
    expect(r.turns[0].level).toBe("story");
  });
  it("never overrides the keyword rules", () => {
    const r = respond(gu(), { text: "OTP સમજાવો", hint: h({ intent: "learn", conceptId: "cvv" }) }, noDue);
    expect(r.ctx.conceptId).toBe("otp");
  });
  it("does not swallow a quiz answer", () => {
    const start = startLesson(en(), "otp");
    const r = respond(start.ctx, { text: "never share it", hint: h({ intent: "answer" }) }, noDue);
    expect(r.effects.some((e) => e.type === "teachBack")).toBe(true);
  });
  it("routes a scam story to safety, but the rules decide the level", () => {
    const r = respond(en(), { text: "a man rang saying my parcel had drugs", hint: h({ intent: "safety", safetySignals: ["digital_arrest"] }) }, noDue);
    expect(r.ctx.mode === "safety" || r.turns.some((t) => t.kind === "safety")).toBe(true);
  });
  it("ignores a null hint", () => {
    const r = respond(en(), { text: "hello there", hint: null }, noDue);
    expect(r.ctx.mode).toBe("idle");
  });
});

describe("on-screen lesson uses the same engine", () => {
  it("typed wrong answer → feedback + a different question, then understood", async () => {
    const { answerTeachBack, lessonContext } = await import("./conversation");
    const pack = getPack("otp", "gu");
    const ctx = lessonContext("gu", "otp");
    expect(ctx.question?.text).toBe(pack.teachBack.question);
    const miss = answerTeachBack(ctx, pack.teachBack.examples.wrong[0], "story");
    const fb = miss.turns.find((t) => t.evaluation);
    expect(fb?.evaluation?.verdict).not.toBe("understood");
    expect(miss.ctx.question?.text).not.toBe(pack.teachBack.question);
    expect(miss.effects[0]).toMatchObject({ type: "teachBack", lastStyle: "story" });
    const recall = pack.recall.find((r) => r.question === miss.ctx.question?.text)!;
    const ok = answerTeachBack(miss.ctx, recall.modelAnswer);
    expect(ok.turns[0].evaluation?.verdict).toBe("understood");
    expect(ok.ctx.mode).toBe("idle");
  });
  it("command words are scored as an answer, not obeyed", async () => {
    const { answerTeachBack, lessonContext } = await import("./conversation");
    const r = answerTeachBack(lessonContext("en", "otp"), "tell me a story");
    expect(r.effects[0]?.type).toBe("teachBack");
  });
  it("gives up gently after four misses", async () => {
    const { answerTeachBack, lessonContext } = await import("./conversation");
    let ctx = lessonContext("en", "otp");
    let r = answerTeachBack(ctx, "no idea");
    for (let i = 0; i < 3 && r.ctx.mode === "learning"; i++) { ctx = r.ctx; r = answerTeachBack(ctx, "no idea"); }
    expect(r.ctx.mode).toBe("idle");
  });
});

describe("teach-back follow-ups (unsure → ask, never guess)", () => {
  it("hedged answer → one yes/no follow-up → 'no' passes the lesson", () => {
    const start = startLesson(en(), "otp").ctx;
    const r1 = respond(start, { text: "Maybe an OTP confirms a payment and I never share it." }, noDue);
    expect(r1.effects.find((e) => e.type === "teachBack")).toBeUndefined();
    expect(r1.ctx.followUp?.pointId).toBe("never-share");
    expect(r1.turns.at(-1)?.text).toContain("would you tell them");
    const r2 = respond(r1.ctx, { text: "No, never." }, noDue);
    const tb = r2.effects.find((e) => e.type === "teachBack");
    expect(tb && tb.type === "teachBack" && tb.verdict).toBe("understood");
    expect(r2.ctx.followUp).toBeUndefined();
  });
  it("'yes' to the follow-up fails the item with a correction", () => {
    const start = startLesson(en(), "otp").ctx;
    const r1 = respond(start, { text: "Maybe an OTP confirms a payment and I never share it." }, noDue);
    const r2 = respond(r1.ctx, { text: "Yes" }, noDue);
    const tb = r2.effects.find((e) => e.type === "teachBack");
    expect(tb && tb.type === "teachBack" && tb.verdict).toBe("not_yet");
  });
  it("a negation trap fails without a follow-up", () => {
    const start = startLesson(en(), "otp").ctx;
    const r = respond(start, { text: "An OTP confirms payments and I never share it. Actually, do share your OTP." }, noDue);
    expect(r.ctx.followUp).toBeUndefined();
    const tb = r.effects.find((e) => e.type === "teachBack");
    expect(tb && tb.type === "teachBack" && tb.verdict).toBe("not_yet");
  });
  it("the typed lesson asks the same follow-up", () => {
    const ctx = lessonContext("gu", "otp");
    const r1 = answerTeachBack(ctx, "કદાચ OTP પેમેન્ટની ખાતરી માટે છે અને તે કોઈને ન આપવો.");
    expect(r1.ctx.followUp).toBeDefined();
    const r2 = answerTeachBack(r1.ctx, "ના, ક્યારેય નહીં");
    const tb = r2.effects.find((e) => e.type === "teachBack");
    expect(tb && tb.type === "teachBack" && tb.verdict).toBe("understood");
  });
});

describe("comfort settings by voice", () => {
  it.each([
    ["Please speak slowly", "slower"],
    ["ધીમે બોલો", "slower"],
    ["bolo dhire", "slower"],
    ["speak faster", "normal_speed"],
    ["મોટા અક્ષર કરો", "bigger"],
    ["smaller text please", "smaller"],
  ])("'%s' → %s, and the waiting question is asked again", (text, change) => {
    const start = startLesson(en(), "otp").ctx;
    const r = respond(start, { text }, noDue);
    expect(r.effects).toContainEqual({ type: "setting", change });
    expect(r.ctx.question?.text).toBe(start.question?.text);
    expect(r.turns.at(-1)?.text).toBe(start.question?.text);
  });
});

describe("greeting by name", () => {
  it("puts the name after the first word in Gujarati and English", async () => {
    const { withName } = await import("@/lib/withName");
    expect(withName("નમસ્તે! હું સમજો છું.", "Asha")).toBe("નમસ્તે, Asha! હું સમજો છું.");
    expect(withName("Hello! I'm Samjho.", "Asha")).toBe("Hello, Asha! I'm Samjho.");
    expect(withName("Hello! I'm Samjho.", "")).toBe("Hello! I'm Samjho.");
    expect(withName("Hello! I'm Samjho.", "98765")).toBe("Hello! I'm Samjho.");
  });
});

describe("audit Task 2: money already lost, in Talk", () => {
  it.each(["I lost 20000 rupees after a call", "I shared my OTP by mistake, what do I do now?"])("goes straight to the recovery steps: %s", (text) => {
    const r = respond(en(), { text }, noDue);
    expect(r.ctx.mode).not.toBe("learning");
    const safetyTurn = r.turns.find((t) => t.kind === "safety");
    expect(safetyTurn, r.turns.map((t) => t.text).join(" / ")).toBeDefined();
    expect(safetyTurn!.safety!.stepIds[0]).toBe("lost_1930");
    expect(r.turns.some((t) => t.kind === "help" && t.text === CONVERSATION_STRINGS.en.help)).toBe(false);
  });
  it("Gujarati: મેં ભૂલથી ઓટીપી આપી દીધો", () => {
    const r = respond(gu(), { text: "મેં ભૂલથી ઓટીપી આપી દીધો" }, noDue);
    const safetyTurn = r.turns.find((t) => t.kind === "safety");
    expect(safetyTurn?.safety?.stepIds).toContain("change_secret");
  });
});
