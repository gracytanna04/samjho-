// What Samjho says about a topic, for this person, this time.
//
// First time: a full answer that starts from what the person already knows on this phone.
// Asked again: the last answer did not help, so each time is simpler or a different picture, never the
// same words twice in a row. All of it is lesson text that is already on the phone, so it costs no waiting.

import type { ConceptId } from "@/content/concepts";
import type { ConceptPack } from "@/content/schema";
import { getPack } from "@/content/packs";
import { BASICS_STRINGS, type BankWord } from "@/i18n/basics";
import { CONVERSATION_STRINGS, type ConvLang } from "@/i18n/conversation";
import type { ConceptProgress, ExplanationStyle } from "@/lib/progress";
import { gradeAnswer } from "./grader";
import { knowsNothing, mixesUp } from "./learner";

/** What the phone remembers about one lesson. */
export type Known = Pick<ConceptProgress, "status" | "missingPointIds" | "teachBackAttempts" | "lastVerdict">;

/** "About 50 words": the most Samjho says in one go in a lesson. Stories are up to 52 words, so the hard cap is 60. */
export const MAX_LESSON_WORDS = 60;
export const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length;

/** As many of the sentences as fit, in order of importance. The first is always said. */
function fit(parts: (string | undefined)[], room: number): string {
  const said: string[] = [];
  for (const p of parts) {
    if (!p || said.includes(p)) continue;
    if (said.length === 0 || wordCount([...said, p].join(" ")) <= room) said.push(p);
  }
  return said.join(" ");
}

/** Lesson facts, the ones that add most to what was just said first. */
function newFacts(pack: ConceptPack, said: string): string[] {
  const heard = new Set(said.toLowerCase().split(/[\s,.;:'"!?।]+/));
  const known = (f: string) => {
    const w = f.toLowerCase().split(/[\s,.;:'"!?।]+/).filter(Boolean);
    return w.filter((x) => heard.has(x)).length / w.length;
  };
  return [...pack.facts].sort((a, b) => known(a) - known(b));
}

export type Explanation = { text: string; style: ExplanationStyle };
type Ask = { lang: ConvLang; id: ConceptId; /** How often it was explained already in this talk. */ times: number; text?: string; known?: Known; /** Said before a repeated explanation. */ intro?: string; room?: number };

/** True when the plainest wording exists in this language (new lines reach the preview languages later). */
function plainText(lang: ConvLang, id: ConceptId): string | null {
  const text = BASICS_STRINGS[lang].plain[id];
  return lang !== "en" && text === BASICS_STRINGS.en.plain[id] ? null : text;
}

export function explainLesson({ lang, id, times, text = "", known, intro, room = MAX_LESSON_WORDS }: Ask): Explanation {
  const s = CONVERSATION_STRINGS[lang];
  const pack = getPack(id, lang);
  const triedBefore = known?.status === "in_progress" && known.teachBackAttempts >= 2 && known.lastVerdict !== "understood";
  if (times === 0 && !triedBefore) return { text: firstAnswer(pack, lang, text, known, room), style: "simple" };

  const again: (Explanation & { intro: string })[] = [
    { intro: s.simplerIntro, text: plainText(lang, id) ?? `${pack.title}: ${pack.tagline}.`, style: "alternative" },
    { intro: s.exampleIntro, text: pack.analogy, style: "analogy" },
    ...pack.alternatives.slice(0, 1).map((t) => ({ intro: s.exampleIntro, text: t, style: "alternative" as const })),
    { intro: s.storyIntro, text: pack.story, style: "story" as const },
    ...pack.alternatives.slice(1).map((t) => ({ intro: s.exampleIntro, text: t, style: "alternative" as const })),
  ];
  const turn = Math.max(0, times - 1);
  const step = again[turn % again.length];
  const before = times === 0 ? undefined : intro ?? step.intro;
  // Every way was tried once: say that asking is fine, and that a person can help too.
  const after = turn >= again.length ? BASICS_STRINGS[lang].askSomeone : undefined;
  const said = before && wordCount(before) + wordCount(step.text) <= room ? `${before} ${step.text}` : step.text;
  return { text: fit([said, after], room + (after ? wordCount(after) : 0)), style: step.style };
}

function firstAnswer(pack: ConceptPack, lang: ConvLang, text: string, known: Known | undefined, room: number): string {
  const b = BASICS_STRINGS[lang];
  // They know the lesson: remind, and add something, instead of starting from zero.
  if (known?.status === "learned") return fit([b.knownIntro, pack.definition, ...newFacts(pack, pack.definition)], room);
  // They have an idea of it, but a wrong one: put that right first.
  const both = mixesUp(text);
  if (both) {
    const [asked, other] = both.map((id) => getPack(id, lang));
    return fit([b.notTheSame(asked.title, other.title), `${asked.title}: ${asked.tagline}.`, `${other.title}: ${other.tagline}.`, pack.simple, ...newFacts(pack, pack.tagline)], room);
  }
  const wrong = text && gradeAnswer(text, pack.teachBack.rubric, pack.teachBack.misconceptions, { conceptId: pack.id, lang }).misconceptions.find((m) => pack.teachBack.misconceptions.some((x) => x.id === m.id));
  if (wrong) return fit([wrong.correction, pack.simple, ...newFacts(pack, pack.simple)], room);
  if (knowsNothing(text)) return fit([`${pack.title}: ${pack.tagline}.`, pack.simple], room);
  // They answered the check question before and one point was missing: that point comes along.
  const missing = known && pack.teachBack.rubric.find((p) => p.required && known.missingPointIds.includes(p.id))?.explainIfMissing;
  if (missing) return fit([pack.definition, missing, ...newFacts(pack, pack.definition)], room);
  return fit([pack.simple, ...newFacts(pack, pack.simple)], room);
}

/** An everyday bank word. Null when it is not written in this language yet. */
export function explainWord(lang: ConvLang, word: BankWord, times: number): string | null {
  const w = BASICS_STRINGS[lang].words[word];
  if (lang !== "en" && w.say === BASICS_STRINGS.en.words[word].say) return null;
  if (times === 0) return w.say;
  const s = CONVERSATION_STRINGS[lang];
  const again = [`${s.simplerIntro} ${w.plain}`, `${s.exampleIntro} ${w.example}`];
  const said = again[(times - 1) % again.length];
  return times > again.length ? `${said} ${BASICS_STRINGS[lang].askSomeone}` : said;
}
