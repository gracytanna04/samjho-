// The English source of every translatable part of the app, split into parts
// small enough to translate in one request:
//   str:<prefix>   one string file (ui, companion, safety, …)
//   concepts       topic titles, summaries and short answers
//   pack:<id>      one lesson pack (text only; keywords stay English: answers are graded in English)
//   story:<id>     one weekly story
//   misc           single lines used by the engine
import { STRING_FILES } from "@/content/reviewSheet";
import { PACKS } from "@/content/packs";
import { mapPackText } from "@/content/packText";
import { CONCEPTS, type ConceptId } from "@/content/concepts";
import { STORIES_DRAFT } from "@/content/stories";
import { UNSAFE_CORRECTION } from "@/engine/grader";
import { flattenLeaves, type Leaves } from "./leaves";

export const STRING_PREFIXES = STRING_FILES.map((f) => f.prefix);
export const PACK_IDS = Object.keys(PACKS) as ConceptId[];
export const STORY_IDS = STORIES_DRAFT.map((s) => s.id);

export const CORE_PARTS = [...STRING_PREFIXES.map((p) => `str:${p}`), "concepts", "misc"];

export function isPart(part: string): boolean {
  if (CORE_PARTS.includes(part)) return true;
  if (part.startsWith("pack:")) return PACK_IDS.includes(part.slice(5) as ConceptId);
  if (part.startsWith("story:")) return STORY_IDS.includes(part.slice(6));
  return false;
}

export function englishConcepts() {
  return Object.fromEntries(CONCEPTS.map((c) => [c.id, { ...c.text.en }]));
}

export function englishMisc() {
  return { unsafeCorrection: UNSAFE_CORRECTION.en! };
}

export function packLeaves(id: ConceptId): Leaves {
  const out: Leaves = {};
  mapPackText(PACKS[id].en, (rowId, text) => {
    if (text.trim()) out[rowId] = text;
    return text;
  });
  return out;
}

/** English leaves (path → text, functions as {1} templates) for one part. */
export function englishLeaves(part: string): Leaves {
  if (part.startsWith("str:")) {
    const f = STRING_FILES.find((x) => x.prefix === part.slice(4));
    return f ? flattenLeaves(f.en) : {};
  }
  if (part === "concepts") return flattenLeaves(englishConcepts());
  if (part === "misc") return flattenLeaves(englishMisc());
  if (part.startsWith("pack:")) return packLeaves(part.slice(5) as ConceptId);
  if (part.startsWith("story:")) {
    const s = STORIES_DRAFT.find((x) => x.id === part.slice(6));
    return s ? flattenLeaves(s.text.en) : {};
  }
  return {};
}
