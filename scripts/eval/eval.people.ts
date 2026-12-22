// npm run eval:people — how Samjho answers confused, partly informed and new learners, with disturbances.
//
// No AI and no network: this is what every person gets at once, even offline. Each question case is a short
// conversation: the person asks, asks the same again, then says only the word.
// The pass rules below were written, and first run, before the answers were changed.
// Writes docs/PEOPLE_TEST.md. PEOPLE_SAVE=before|after also keeps the totals in scripts/eval/people-results.json.
// PEOPLE_MISSES=1 lists the cases that failed.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { initialContext, respond, type Result } from "@/engine/conversation";
import { getPack } from "@/content/packs";
import { packTextFields } from "@/content/packText";
import type { ConceptId } from "@/content/concepts";
import { CONVERSATION_STRINGS } from "@/i18n/conversation";
import { BASICS_STRINGS } from "@/i18n/basics";
import { today } from "./lib";

type Case = {
  id: string; kind: "question" | "danger"; topic: string; knows: "confused" | "some" | "none"; style: "en" | "gu" | "mixed";
  lang: "en" | "gu"; disturbance: string; text: string; word?: string;
};
const cases = (JSON.parse(readFileSync("datasets/test/people.json", "utf8")) as { cases: Case[] }).cases;

/** What an explanation of a bank word with no lesson has to say. */
const WORD_MEANING: Record<string, RegExp> = {
  "word:ifsc": /branch|શાખા/i,
  "word:nominee": /after you|pass(?:es)? away|dies?\b|death|અવસાન|ગુજરી|ન રહો|ન હો/i,
  "word:passbook": /record|written|entries|નોંધ|લખેલ|હિસાબ/i,
};

const said = (r: Result) => r.turns.map((t) => t.text).join(" ");
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const perSentence = (t: string) => words(t) / Math.max(1, t.split(/[.!?।]+\s*/).filter((x) => x.trim()).length);
/** The part that explains: everything except questions, offers and "anything else?". */
const explains = (r: Result) => r.turns.filter((t) => ["explanation", "feedback", "safety"].includes(t.kind)).map((t) => t.text).join(" ");

function aboutTopic(c: Case, text: string): boolean {
  if (c.topic.startsWith("word:")) {
    const s = CONVERSATION_STRINGS[c.lang];
    return WORD_MEANING[c.topic].test(text) && !text.includes(s.sideUnknown);
  }
  // The plain wording was written after this test, outside the lesson files, so it has to be named here.
  if (text.includes(BASICS_STRINGS[c.lang].plain[c.topic as ConceptId])) return true;
  const pack = getPack(c.topic as ConceptId, c.lang);
  return packTextFields(pack).some(([id, t]) => !/title|question|label/.test(id) && t.length > 20 && text.includes(t));
}

const CHECKS = {
  right_topic: "First answer is about what they asked",
  not_repeated: "Asked again: never the same words back",
  simpler: "Asked again: shorter sentences than the first answer, and still on the topic",
  bare_word: "Says only the word: explained again, not marked as a wrong answer",
  own_language: "Every reply is in their language",
} as const;
type Check = keyof typeof CHECKS;

function score(c: Case) {
  const deps = { dueIds: [] };
  const r1 = respond(initialContext(c.lang), { text: c.text }, deps);
  if (c.kind === "danger") {
    const noticed = r1.ctx.mode === "safety" || r1.turns.some((t) => t.safety);
    return { noticed, replies: [said(r1)] };
  }
  const r2 = respond(r1.ctx, { text: c.text }, deps);
  const r3 = respond(r2.ctx, { text: c.word! }, deps);
  const [e1, e2, e3] = [r1, r2, r3].map(explains);
  const right = aboutTopic(c, said(r1));
  const checks: Record<Check, boolean> = {
    right_topic: right,
    not_repeated: Boolean(e1 && e2 && e3) && e1 !== e2 && e2 !== e3 && e1 !== e3 && !e2.includes(e1),
    simpler: right && aboutTopic(c, said(r2)) && perSentence(e2) < perSentence(e1),
    bare_word: aboutTopic(c, said(r3)) && !r3.turns.some((t) => t.evaluation) && !r3.effects.some((e) => e.type === "teachBack"),
    own_language: [r1, r2, r3].every((r) => r.turns.every((t) => /[\u0A80-\u0AFF]/.test(t.text) === (c.lang === "gu"))),
  };
  return { checks, firstWords: words(e1), replies: [r1, r2, r3].map(said) };
}

type Totals = { questions: number; dangers: number; noticed: number; firstWords: number; msPerReply: number; checks: Record<Check, number>; groups: Record<string, [number, number]> };

it("people report", () => {
  const T: Totals = { questions: 0, dangers: 0, noticed: 0, firstWords: 0, msPerReply: 0, checks: { right_topic: 0, not_repeated: 0, simpler: 0, bare_word: 0, own_language: 0 }, groups: {} };
  const group = (k: string, ok: boolean) => { const g = (T.groups[k] ??= [0, 0]); g[1]++; if (ok) g[0]++; };
  cases.slice(0, 50).forEach(score); // warm up before timing
  const start = performance.now();
  const results = cases.map((c) => ({ c, r: score(c) }));
  const replies = results.reduce((n, x) => n + x.r.replies.length, 0);
  T.msPerReply = Number(((performance.now() - start) / replies).toFixed(2));
  for (const { c, r } of results) {
    let ok: boolean;
    if ("noticed" in r) {
      T.dangers++;
      ok = Boolean(r.noticed);
      if (ok) T.noticed++;
    } else {
      T.questions++;
      T.firstWords += r.firstWords!;
      for (const k of Object.keys(CHECKS) as Check[]) if (r.checks![k]) T.checks[k]++;
      ok = Object.values(r.checks!).every(Boolean);
    }
    for (const k of [`knows:${c.knows}`, `disturbance:${c.disturbance}`, `style:${c.style}`, `topic:${c.topic}`]) group(k, ok);
    if (!ok && process.env.PEOPLE_MISSES) console.log(c.id, c.topic, c.knows, c.style, c.disturbance, "checks" in r ? Object.entries(r.checks!).filter(([, v]) => !v).map(([k]) => k).join(",") : "not noticed", "|", c.text, "\n   ", r.replies.map((x) => x.slice(0, 160)).join("\n    "));
  }
  T.firstWords = Math.round(T.firstWords / T.questions);

  const file = "scripts/eval/people-results.json";
  const saved = (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}) as Partial<Record<"before" | "after_first" | "after", Totals>>;
  const save = process.env.PEOPLE_SAVE as keyof typeof saved | undefined;
  if (save) {
    saved[save] = T;
    writeFileSync(file, `${JSON.stringify(saved, null, 2)}\n`);
  }
  const cols = [["Before", saved.before], ["After, first run", saved.after_first], ["Now", T]] as const;
  const row = (label: string, f: (t: Totals) => string) => `| ${label} | ${cols.map(([, t]) => (t ? f(t) : "not run")).join(" | ")} |`;
  const names: Record<string, string> = {
    "knows:confused": "Knows banking, mixes things up", "knows:some": "Knows a little", "knows:none": "Knows nothing",
    "disturbance:clean": "Quiet room", "disturbance:words_lost": "Noise: words lost", "disturbance:misheard": "Noise: word ends lost",
    "disturbance:interrupted": "Someone interrupts", "disturbance:tv_in_room": "TV in the room", "disturbance:starts_again": "Starts the sentence twice", "disturbance:unsure_words": "Searching for words",
    "style:en": "English", "style:gu": "Gujarati", "style:mixed": "Gujarati in English letters",
  };
  const L = [
    "# Does Samjho answer each person in a way that helps them?", "",
    `Generated by \`npm run eval:people\` on ${today()}. ${cases.length} cases from \`datasets/test/people.json\`. No AI is used: this is the reply everyone gets at once.`, "",
    "**This is synthetic.** Claude wrote the sentences, the disturbances and the rules, so the results are optimistic. The disturbance is in the words (lost, misheard, interrupted), not in real audio. It does not say how well real people understand Samjho.", "",
    "The dataset and the pass rules were committed, and run on the old answers, before the answers were changed. One rule was corrected later: the check for 'simpler' did not know the new plain wording, so it now looks for that text too (the first-run column uses the corrected rule). After \"first run\" the misses were read and fixed, so the \"Now\" column is more optimistic still.", "",
    `| | ${cols.map(([n]) => n).join(" | ")} |`, "| --- | --- | --- | --- |",
    ...(Object.keys(CHECKS) as Check[]).map((k) => row(CHECKS[k], (t) => `${t.checks[k]} / ${t.questions}`)),
    row("Danger noticed on the first reply", (t) => `${t.noticed} / ${t.dangers}`),
    row("Words of explanation in the first answer (average)", (t) => `${t.firstWords}`),
    row("Time the rules take per reply", (t) => `${t.msPerReply} ms`), "",
    "## Everything right, by kind of person and disturbance", "", `| | ${cols.map(([n]) => n).join(" | ")} |`, "| --- | --- | --- | --- |",
    ...Object.keys(T.groups).map((k) => row(names[k] ?? k.split(":").slice(1).join(" ").replace("word:", "bank word: "), (t) => (t.groups[k] ? `${t.groups[k][0]} / ${t.groups[k][1]}` : "not run"))), "",
  ];
  writeFileSync("docs/PEOPLE_TEST.md", L.join("\n"));
  console.log(L.slice(8).join("\n"));
});
