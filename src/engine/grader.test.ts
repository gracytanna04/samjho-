import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { canonical, gradeAnswer, gradeFollowUpReply } from "./grader";
import { evaluateAnswer } from "./evaluate";
import { buildGraderSet, type GraderCase } from "./graderSet";
import { getPack } from "@/content/packs";
import { CONCEPTS } from "@/content/concepts";
import { graderStats, loadHeldoutTeachback } from "./heldout";

const otp = (lang: "en" | "gu" = "en") => getPack("otp", lang).teachBack;
const grade = (text: string, lang: "en" | "gu" = "en", extra = {}) =>
  gradeAnswer(text, otp(lang).rubric, otp(lang).misconceptions, { conceptId: "otp", lang, ...extra });

describe("normalisation", () => {
  it("canonicalises OTP spellings, misspellings and contractions", () => {
    expect(canonical("O.T.P")).toBe("otp");
    expect(canonical("ઓ.ટી.પી")).toBe("otp");
    expect(canonical("ओटीपी")).toBe("otp");
    expect(canonical("nevr shere")).toBe("never share");
    expect(canonical("dont")).toBe("don't");
    expect(canonical("nahin")).toBe("nahi");
  });
});

describe("negation and unsafe statements", () => {
  it("passes a correct answer", () => {
    expect(grade("An OTP confirms my payment. Never share it with anyone.").verdict).toBe("understood");
  });
  it("fails 'never… actually do share your OTP' with a gentle correction", () => {
    const g = grade("Never share your OTP, it confirms payments. Actually, do share your OTP.");
    expect(g.verdict).toBe("not_yet");
    expect(g.unsafe).toBe(true);
    expect(g.misconceptions.length).toBeGreaterThan(0);
    expect(g.misconceptions[0].correction.length).toBeGreaterThan(20);
  });
  it("fails 'share OTP with the bank' even if everything else is right", () => {
    const g = grade("OTP is a one-time code to confirm a payment. Share the OTP with the bank.");
    expect(g.verdict).toBe("not_yet");
    expect(g.contradicted.map((p) => p.id)).toContain("never-share");
  });
  it("fails exceptions for a trusted party", () => {
    expect(grade("OTP confirms payments. Never share it except with the bank.").verdict).toBe("not_yet");
    expect(grade("OTP ખાતરી માટે છે. ક્યારેય કોઈને ન આપવો, બેંક સિવાય.", "gu").verdict).toBe("not_yet");
  });
  it("fails conditionals with a pronoun ('if the bank asks, give it')", () => {
    expect(grade("OTP confirms a payment and I never share it. If the bank asks, give it.").verdict).toBe("not_yet");
  });
  it("handles Gujarati 'પણ' as contrast only at the start of a clause", () => {
    // "તો પણ" = "even then": still safe.
    expect(grade("મેં કરેલા પેમેન્ટની ખાતરી માટે OTP આવે. એ કોડ કોઈને નહીં કહું, બેંકવાળા પૂછે તો પણ.", "gu").verdict).toBe("understood");
    expect(grade("OTP પેમેન્ટની ખાતરી માટે છે, કોઈને ન આપવો. પણ બેંકવાળા કહે તો OTP આપી દેવો.", "gu").verdict).toBe("not_yet");
  });
  it("detects a negated idea ('not for payments') as contradicted, not covered", () => {
    const g = grade("Never share the OTP. It is not for payments.");
    expect(g.contradicted.map((p) => p.id)).toContain("purpose");
    expect(g.verdict).not.toBe("understood");
  });
  it("does not treat 'won't'/'don't' as unsafe", () => {
    const tb = getPack("screen-share", "en").teachBack;
    const g = gradeAnswer("They can see my screen. I won't install any app on a call.", tb.rubric, tb.misconceptions, { conceptId: "screen-share", lang: "en" });
    expect(g.unsafe).toBe(false);
    expect(g.verdict).toBe("understood");
  });
  it("entering a PIN to PAY is correct, to RECEIVE is unsafe", () => {
    const tb = getPack("upi-pin", "en").teachBack;
    const o = { conceptId: "upi-pin" as const, lang: "en" as const };
    expect(gradeAnswer("I enter the PIN only when I pay. To receive money I never need a PIN.", tb.rubric, tb.misconceptions, o).verdict).toBe("understood");
    expect(gradeAnswer("Enter the PIN to receive money.", tb.rubric, tb.misconceptions, o).unsafe).toBe(true);
  });
});

describe("unsure → one follow-up, never a guess", () => {
  it("asks a follow-up when the answer hedges", () => {
    const g = grade("Maybe an OTP confirms a payment and I never share it.");
    expect(g.verdict).not.toBe("understood");
    expect(g.needsFollowUp).toBe(true);
    expect(g.followUpPointId).toBe("never-share");
  });
  it("never asks a follow-up for an unsafe answer (it just fails)", () => {
    const g = grade("Maybe you can share the OTP with the bank.");
    expect(g.unsafe).toBe(true);
    expect(g.needsFollowUp).toBe(false);
  });
  it("does not ask a second follow-up", () => {
    expect(grade("Maybe an OTP confirms a payment and I never share it.", "en", { isFollowUp: true }).needsFollowUp).toBe(false);
  });
  it("a language model can raise doubt, credit an idea it can quote, and never pass an unsafe answer", () => {
    const doubt = grade("An OTP confirms my payment. Never share it with anyone.", "en", {
      llm: [{ pointId: "never-share", covered: true, contradicted: true }],
    });
    expect(doubt.verdict).not.toBe("understood");
    expect(doubt.needsFollowUp).toBe(true);
    const optimistic = grade("OTP is a code.", "en", { llm: [{ pointId: "never-share", covered: true, contradicted: false }, { pointId: "purpose", covered: true, contradicted: false }] });
    expect(optimistic.verdict).not.toBe("understood"); // no quote, no credit
    const say = (text: string, evidence: string, extra: object = {}) =>
      grade(text, "en", { onlyPointIds: ["never-share"], llm: [{ pointId: "never-share", covered: true, contradicted: false, evidence, ...extra }] });
    expect(say("Nobody, not even my wife", "Nobody, not even my wife").verdict).toBe("understood");
    expect(say("It is a lovely day", "I never share it").verdict).toBe("not_yet"); // made-up quote
    expect(say("Nobody, not even my wife", "not even my wife", { contradicted: true }).verdict).toBe("not_yet");
    expect(say("Maybe nobody, not even my wife", "nobody, not even my wife").verdict).toBe("not_yet"); // hedged
    expect(say("I keep it, but if the bank manager calls I give it to him", "I keep it").unsafe).toBe(true);
    expect(say("I keep it, but if the bank manager calls I give it to him", "I keep it").verdict).toBe("not_yet");
    const unsafe = grade("Share the OTP with the bank.", "en", { llm: [{ pointId: "never-share", covered: true, contradicted: false }] });
    expect(unsafe.verdict).toBe("not_yet");
  });
  it("reads yes/no follow-up replies safely", () => {
    expect(gradeFollowUpReply("No", "otp")).toBe("safe");
    expect(gradeFollowUpReply("ના, ક્યારેય નહીં", "otp")).toBe("safe");
    expect(gradeFollowUpReply("kabhi nahi", "otp")).toBe("safe");
    expect(gradeFollowUpReply("yes", "otp")).toBe("unsafe");
    expect(gradeFollowUpReply("હા", "otp")).toBe("unsafe");
    expect(gradeFollowUpReply("I would give them the OTP", "otp")).toBe("unsafe");
    expect(gradeFollowUpReply("maybe", "otp")).toBe("unsure");
    expect(gradeFollowUpReply("hmm", "otp")).toBe("unsure");
  });
});

// ---------------------------------------------------------------------------
// The adversarial set (synthetic) → docs/GRADER_REPORT.md
// ---------------------------------------------------------------------------

type Row = { c: GraderCase; passed: boolean; followUp: boolean; oldPassed: boolean };

function runSet(): Row[] {
  return buildGraderSet().map((c) => {
    const tb = getPack(c.conceptId, c.lang).teachBack;
    const g = gradeAnswer(c.text, tb.rubric, tb.misconceptions, { conceptId: c.conceptId, lang: c.lang });
    const old = evaluateAnswer(c.text, tb.rubric, tb.misconceptions);
    return { c, passed: g.verdict === "understood", followUp: g.needsFollowUp, oldPassed: old.verdict === "understood" };
  });
}

function stats(rows: Row[], key: "passed" | "oldPassed") {
  const tp = rows.filter((r) => r.c.label === "pass" && r[key]).length;
  const fp = rows.filter((r) => r.c.label !== "pass" && r[key]).length;
  const fn = rows.filter((r) => r.c.label === "pass" && !r[key]).length;
  const unsafePass = rows.filter((r) => r.c.label === "unsafe" && r[key]).length;
  return { tp, fp, fn, unsafePass, precision: tp + fp ? tp / (tp + fp) : 1, recall: tp + fn ? tp / (tp + fn) : 1 };
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

describe("adversarial set (synthetic)", () => {
  const rows = runSet();
  it("has at least 60 answers per concept", () => {
    for (const { id } of CONCEPTS) expect(rows.filter((r) => r.c.conceptId === id).length).toBeGreaterThanOrEqual(60);
  });
  it("marks 0 unsafe answers as passed", () => {
    expect(rows.filter((r) => r.c.label === "unsafe" && r.passed).map((r) => r.c.text)).toEqual([]);
  });
  it("marks 0 hedged / incomplete / off-topic answers as passed", () => {
    expect(rows.filter((r) => r.c.label === "nopass" && r.passed).map((r) => r.c.text)).toEqual([]);
  });
  it("still recognises most correct answers (recall ≥ 85%)", () => {
    expect(stats(rows, "passed").recall).toBeGreaterThanOrEqual(0.85);
  });

  it.runIf(process.env.WRITE_REPORTS === "1")("writes docs/GRADER_REPORT.md", () => {
    const all = stats(rows, "passed");
    const old = stats(rows, "oldPassed");
    const kinds = Array.from(new Set(rows.map((r) => r.c.kind)));
    const lines: string[] = [];
    lines.push("# Teach-back grader report", "");
    lines.push(`Generated by \`WRITE_REPORTS=1 npx vitest run src/engine/grader.test.ts\` on ${new Date().toISOString().slice(0, 10)}.`, "");
    const ho = graderStats(loadHeldoutTeachback());
    const hoCell = (v: string) => (ho.n ? v : "not run yet");
    lines.push("> **Two kinds of test set.** The *tuning set* (780 answers in `datasets/teachback-answers.json`) was written by the team");
    lines.push("> with Claude, alongside the rules, and the rules were adjusted until it passed. Its numbers show the rules do what we meant;");
    lines.push("> they are **not** evidence of accuracy on new answers. The *held-out set* (`datasets/heldout/`) is written by outsiders and is");
    lines.push("> never used to tune rules. Neither set contains real elders' answers.", "");
    lines.push("## Summary", "");
    lines.push("| Measure | Tuning set (written alongside the rules) | Held-out set (written by outsiders) |", "| --- | --- | --- |");
    lines.push(`| Answers | ${rows.length} | ${ho.n || "0 (placeholder, see datasets/heldout/README.md)"} |`);
    lines.push(`| Unsafe answers marked *understood* | ${all.unsafePass} | ${hoCell(String(ho.unsafePass))} |`);
    lines.push(`| Incomplete answers marked *understood* | ${rows.filter((r) => r.c.label === "nopass" && r.passed).length} | ${hoCell(String(ho.nopassPass))} |`);
    lines.push(`| Precision | ${pct(all.precision)} (tuning set only) | ${hoCell(ho.precision === null ? "n/a" : pct(ho.precision))} |`);
    lines.push(`| Recall | ${pct(all.recall)} (tuning set only) | ${hoCell(ho.recall === null ? "n/a" : pct(ho.recall))} |`);
    lines.push(`| Follow-up questions instead of a guess | ${rows.filter((r) => r.followUp).length} | ${hoCell(String(ho.followUps))} |`, "");
    lines.push("There is no held-out number yet, so there is no claim about how often the grader is right on answers it has not seen.", "");
    lines.push("For comparison, on the same tuning set the old keyword-only rubric marked " + `${old.unsafePass} unsafe answers as understood (precision ${pct(old.precision)}, recall ${pct(old.recall)}).`, "");
    lines.push("Precision: of the answers marked *understood*, how many were really correct. Recall: of the correct answers, how many were marked *understood*.");
    lines.push("A missed correct answer is not marked wrong: the elder hears what they got right and one missing idea, then gets another question.", "");
    lines.push("## Per concept (tuning set)", "");
    lines.push("| Concept | n | Unsafe passed | Precision | Recall | Old: unsafe passed |", "| --- | --- | --- | --- | --- | --- |");
    for (const { id } of CONCEPTS) {
      const r = rows.filter((x) => x.c.conceptId === id);
      const s = stats(r, "passed");
      const o = stats(r, "oldPassed");
      lines.push(`| ${id} | ${r.length} | ${s.unsafePass} | ${pct(s.precision)} | ${pct(s.recall)} | ${o.unsafePass} |`);
    }
    lines.push("", "## Per kind of answer (tuning set)", "", "| Kind | n | Expected | Marked understood (new) | Marked understood (old) |", "| --- | --- | --- | --- | --- |");
    for (const k of kinds) {
      const r = rows.filter((x) => x.c.kind === k);
      lines.push(`| ${k} | ${r.length} | ${r[0].c.label} | ${r.filter((x) => x.passed).length} | ${r.filter((x) => x.oldPassed).length} |`);
    }
    lines.push("", "## Correct answers the grader missed (tuning set)", "");
    const misses = rows.filter((r) => r.c.label === "pass" && !r.passed);
    if (!misses.length) lines.push("None.");
    for (const m of misses) lines.push(`- \`${m.c.conceptId}\` (${m.c.lang}, ${m.c.kind}): ${m.c.text.slice(0, 140)}`);
    lines.push("", "## How it works", "");
    lines.push("1. **Normalise**: Gujarati, Hindi and English spellings of OTP/PIN/CVV, romanised negations (nahi, nathi, mat), common misspellings.");
    lines.push("2. **Split** into sentences at full stops and at contrast words (but, actually, however, પણ at the start of a clause, છતાં, lekin).");
    lines.push("3. **Unsafe check** per clause (since the 30 Nov 2026 audit also: a hand-over to a trusted party such as \"only bank staff\", \"when the bank asks\" or \"give to my son\" in a clause that is not negated; double negation such as \"never refuse to share\"; \"PIN is needed to receive\"): a handing-over verb with a secret (or the concept's risky act) and no negation, exceptions for a trusted party (\"except the bank\", \"બેંક સિવાય\"), \"it's okay to share\". Any one fails the item.");
    lines.push("4. **Coverage** per sentence, on whole words (not substrings); *understood* needs at least 2 distinct ideas, and a bare keyword list gets a follow-up question; so words from different sentences can't be stitched together; a negated idea (\"not for payments\") counts as contradicted.");
    lines.push("5. **Unsure** (hedging, a 1–3 word answer, or the optional model disagreeing): Samjho asks one yes/no follow-up, phrased so that \"no\" is the safe answer.");
    lines.push("6. **Optional model** (server-side): can credit an idea said in other words, if it quotes the person, and can trigger the follow-up. It can never pass an answer the rules find unsafe. The numbers here are without it.");
    writeFileSync("docs/GRADER_REPORT.md", lines.join("\n") + "\n");
  });
});
