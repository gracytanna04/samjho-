// The FIXED lines Samjho speaks: lesson content and standard phrases.
// Only these may be cached as audio. Anything built from what the user said
// (for example a safety read-back) is never cached.
// Isomorphic: used by the browser cache and by the pre-generation route.

import { CONCEPTS, type ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { CONVERSATION_STRINGS, type ConvLang } from "@/i18n/conversation";
import { SAFETY_STRINGS } from "@/i18n/safety";
import { SCAN_STRINGS } from "@/i18n/scan";
import { splitIntoChunks } from "./chunk";
import { PACE_VALUE, type Pace } from "./pace";

/** FNV-1a 32-bit hash as 8 hex chars: short, stable cache keys. */
export function hashKey(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function audioKey(voice: string, lang: string, chunk: string, pace: Pace = "normal"): string {
  return hashKey(`${voice}|${PACE_VALUE[pace]}|${lang}|${chunk}`);
}

function packLines(id: ConceptId, lang: ConvLang): string[] {
  const p = getPack(id, lang, { request: false });
  return [p.simple, p.analogy, p.story, ...p.alternatives, p.teachBack.question, ...p.recall.map((r) => r.question), p.voiceAnswer];
}

function staticPhrases(lang: ConvLang): string[] {
  const out: string[] = [];
  for (const v of Object.values(CONVERSATION_STRINGS[lang])) {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) out.push(...v.filter((x): x is string => typeof x === "string"));
  }
  return out;
}

/**
 * The safety check's spoken result is built only from these fixed, reviewed lines
 * (see safetySpokenParts in CheckScreen), so the most common safety explanations
 * are cached on the device after the first time and can be generated ahead of time.
 */
export function safetyPhrases(lang: ConvLang): string[] {
  const s = SAFETY_STRINGS[lang];
  const sc = SCAN_STRINGS[lang];
  return [
    s.levelHigh, s.levelSuspicious, s.levelUnclear, s.levelSafe,
    `${s.warningSignsTitle}:`, `${s.stepsTitle}:`, `${s.goldenTitle}:`,
    ...Object.values(s.signals), ...Object.values(s.steps), ...s.golden, s.spokenReporting,
    sc.spokenStop, ...Object.values(sc.verdictLine), ...Object.values(sc.noticeLine), sc.injectionWarning, sc.reassuranceWarning, sc.linkGeneric,
  ].map((x) => (/[.:!?।]$/.test(x.trim()) ? x : `${x}.`));
}

/** Lines worth generating ahead of time (lesson content + standard phrases + safety explanations). */
export function pregenerateChunks(lang: ConvLang): string[] {
  const lines = [...CONCEPTS.flatMap((c) => packLines(c.id, lang)), ...staticPhrases(lang), ...safetyPhrases(lang)];
  return Array.from(new Set(lines.flatMap((l) => splitIntoChunks(l))));
}

const fixedCache = new Map<ConvLang, Set<string>>();

/** Every chunk that may be cached: the above plus "intro + lesson line" combinations. */
export function fixedChunks(lang: ConvLang): Set<string> {
  const hit = fixedCache.get(lang);
  if (hit) return hit;
  const s = CONVERSATION_STRINGS[lang];
  const intros = [s.analogyIntro, s.storyIntro, s.exampleIntro, s.simplerIntro, s.teachBackIntro, s.questionAgain].filter(
    (x): x is string => typeof x === "string",
  );
  const set = new Set(pregenerateChunks(lang));
  for (const c of CONCEPTS) {
    for (const line of packLines(c.id, lang)) {
      for (const intro of intros) splitIntoChunks(`${intro} ${line}`).forEach((x) => set.add(x));
    }
  }
  fixedCache.set(lang, set);
  return set;
}

export function isFixedChunk(lang: string, chunk: string): boolean {
  return (lang === "gu" || lang === "en") && fixedChunks(lang).has(chunk);
}
