// How much of each string file an extra-language bundle really translates.
// A leaf counts as translated when the bundle has it, it differs from English
// (brand words like "OTP" or "RUKO" may stay the same), and it is written in
// the language's own script.
import { STRING_FILES, flatten } from "@/content/reviewSheet";
import { PACKS } from "@/content/packs";
import type { ConceptId } from "@/content/concepts";
import { CORE_PACK, CORE_PREFIXES, type ExtraLang, type LangBundle } from "./registry";

/** Unicode ranges of each script (Devanagari for Hindi and Marathi). */
export const SCRIPT: Record<ExtraLang, RegExp> = {
  hi: /[ऀ-ॿ]/,
  mr: /[ऀ-ॿ]/,
  bn: /[ঀ-৿]/,
  pa: /[਀-੿]/,
  od: /[଀-୿]/,
  ta: /[஀-௿]/,
  te: /[ఀ-౿]/,
  kn: /[ಀ-೿]/,
  ml: /[ഀ-ൿ]/,
};

function render(v: unknown): string {
  if (typeof v === "string") return v;
  if (typeof v === "function") {
    try {
      const out = (v as (...a: unknown[]) => unknown)("{1}", "{2}", "{3}");
      return typeof out === "string" ? out : "";
    } catch {
      return "";
    }
  }
  return "";
}

export type FileCoverage = { prefix: string; total: number; translated: number; missing: string[] };

/** Leaves whose English has no letters needing translation (numbers, URLs, brand words only). */
const NEUTRAL = /^[\s\d.,:;!?·•()"'’“”%₹/+\-–—…|{}A-Z0-9]*$|^(https?:|[\w.-]+\.(in|gov\.in|com|org))/;

export function fileCoverage(bundle: LangBundle | undefined, lang: ExtraLang, prefix: string): FileCoverage {
  const f = STRING_FILES.find((x) => x.prefix === prefix);
  if (!f) throw new Error(`unknown string file ${prefix}`);
  const en = flatten(f.en, prefix);
  const tr = flatten(bundle?.strings[prefix] ?? {}, prefix);
  const missing: string[] = [];
  let translated = 0;
  for (const [id, v] of en) {
    const english = render(v);
    if (NEUTRAL.test(english.trim())) { translated++; continue; }
    const t = tr.has(id) ? render(tr.get(id)) : "";
    if (t && SCRIPT[lang].test(t)) translated++;
    else missing.push(id);
  }
  return { prefix, total: en.size, translated, missing };
}

export function packCoverage(bundle: LangBundle | undefined, lang: ExtraLang, id: ConceptId): { ok: boolean; problems: string[] } {
  const p = bundle?.packs?.[id];
  if (!p) return { ok: false, problems: ["pack missing"] };
  const en = PACKS[id].en;
  const problems: string[] = [];
  if (p.id !== id) problems.push("wrong id");
  for (const k of ["title", "simple", "analogy", "story", "voiceAnswer", "definition"] as const) {
    if (k !== "title" && !SCRIPT[lang].test(p[k])) problems.push(`${k} not in script`);
  }
  if (p.teachBack.rubric.length !== en.teachBack.rubric.length) problems.push("rubric size differs from English");
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id).sort().join(",");
  if (ids(p.teachBack.rubric) !== ids(en.teachBack.rubric)) problems.push("rubric ids differ from English");
  if (ids(p.recall) !== ids(en.recall)) problems.push("recall ids differ from English");
  if (p.reviewStatus !== "draft" || p.reviewed) problems.push("must stay draft until a native reviewer approves it");
  return { ok: problems.length === 0, problems };
}

/** True when every core string file is fully translated and the core lesson exists. */
export function coreReady(bundle: LangBundle | undefined, lang: ExtraLang): boolean {
  return CORE_PREFIXES.every((p) => fileCoverage(bundle, lang, p).missing.length === 0) && packCoverage(bundle, lang, CORE_PACK).ok;
}
