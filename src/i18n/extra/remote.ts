// Fetches machine-translated app text for an extra language from our server
// (/api/i18n, which asks Sarvam once and caches) and rebuilds it into the same
// shape as the English text. Complete answers are kept on this phone too, so a
// language loads instantly the second time and works offline.
import { STRING_FILES } from "@/content/reviewSheet";
import { PACKS } from "@/content/packs";
import { mapPackText } from "@/content/packText";
import { STORIES_DRAFT } from "@/content/stories";
import type { ConceptId } from "@/content/concepts";
import { CORE_PARTS, englishConcepts, englishLeaves, englishMisc } from "./sources";
import { applyLeaves, hashText, type Leaves } from "./leaves";
import type { ExtraLang, LangBundle } from "./registry";

const STORE = "samjho.i18n.v1";

/** A short fingerprint of the English source, so stored translations are dropped when the English changes. */
// NEXT_PUBLIC_I18N_REV is a hash of frozen.json + locked.json made at build time (next.config.ts):
// a deploy with new frozen or person-checked lines gets a new URL and replaces what the phone kept.
function fingerprint(leaves: Leaves): string {
  return hashText(JSON.stringify(leaves) + (process.env.NEXT_PUBLIC_I18N_REV ?? ""));
}

function readStored(lang: string, part: string, fp: string): Leaves | null {
  try {
    const raw = localStorage.getItem(`${STORE}.${lang}.${part}`);
    if (!raw) return null;
    const v = JSON.parse(raw) as { fp: string; leaves: Leaves };
    return v.fp === fp ? v.leaves : null;
  } catch {
    return null;
  }
}

function store(lang: string, part: string, fp: string, leaves: Leaves) {
  try {
    localStorage.setItem(`${STORE}.${lang}.${part}`, JSON.stringify({ fp, leaves }));
  } catch {
    // Storage full or blocked: the language still works, it just loads from the network next time.
  }
}

export async function fetchLeaves(lang: string, part: string, fetchImpl: typeof fetch = fetch): Promise<{ leaves: Leaves; complete: boolean }> {
  const fp = fingerprint(englishLeaves(part));
  const stored = readStored(lang, part, fp);
  if (stored) return { leaves: stored, complete: true };
  const res = await fetchImpl(`/api/i18n/${lang}?part=${encodeURIComponent(part)}&v=${fp}`);
  if (!res.ok) throw new Error(`i18n ${res.status}`);
  const data = (await res.json()) as { leaves?: Leaves; complete?: boolean };
  const leaves = data.leaves ?? {};
  if (data.complete) store(lang, part, fp, leaves);
  return { leaves, complete: !!data.complete };
}

/** All app text (string files, topic names, engine lines) for one language. */
export async function fetchCoreBundle(lang: ExtraLang, fetchImpl: typeof fetch = fetch): Promise<LangBundle> {
  const bundle: LangBundle = { strings: {}, packs: {}, stories: {} };
  // Main screens first, so the switch happens as soon as they are ready; 3 at a time to be gentle on the translator.
  const order = ["str:ui", "str:elder", "str:companion", ...CORE_PARTS.filter((p) => !["str:ui", "str:elder", "str:companion"].includes(p))];
  const results = new Map<string, Leaves>();
  let i = 0;
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (i < order.length) {
        const part = order[i++];
        try {
          results.set(part, (await fetchLeaves(lang, part, fetchImpl)).leaves);
        } catch (err) {
          if (part === "str:ui") throw err; // without the main app text, stay in the current language
        }
      }
    }),
  );
  const ui = results.get("str:ui");
  if (!ui || Object.keys(ui).length === 0) throw new Error("no translation");
  for (const f of STRING_FILES) {
    const leaves = results.get(`str:${f.prefix}`);
    if (leaves) bundle.strings[f.prefix] = applyLeaves(f.en, leaves);
  }
  const concepts = results.get("concepts");
  if (concepts) bundle.concepts = applyLeaves(englishConcepts(), concepts);
  const misc = results.get("misc");
  if (misc) bundle.misc = applyLeaves(englishMisc(), misc);
  return bundle;
}

/** One lesson pack or story, added into the language's bundle. */
export async function fetchPart(lang: ExtraLang, part: string, bundle: LangBundle, fetchImpl: typeof fetch = fetch): Promise<void> {
  const { leaves } = await fetchLeaves(lang, part, fetchImpl);
  if (part.startsWith("pack:")) {
    const id = part.slice(5) as ConceptId;
    // Text is translated; keywords stay English because answers are graded in English.
    bundle.packs = { ...bundle.packs, [id]: mapPackText(PACKS[id].en, (rowId, text) => leaves[rowId] ?? text) };
  } else if (part.startsWith("story:")) {
    const s = STORIES_DRAFT.find((x) => x.id === part.slice(6));
    if (s) bundle.stories = { ...bundle.stories, [s.id]: applyLeaves(s.text.en, leaves) as unknown as Record<string, unknown> };
  }
}
