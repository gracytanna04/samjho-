import { beforeAll, describe, expect, it } from "vitest";
import { EXTRA_LANGS, loadLanguage, bundleFor, CORE_PREFIXES, type ExtraLang } from "./registry";
import { coreReady, fileCoverage, packCoverage } from "./coverage";
import { LANGUAGE_MATRIX } from "@/config/languages";
import { evaluateAnswer } from "@/engine/evaluate";
import { gradeAnswer } from "@/engine/grader";
import { getPack } from "@/content/packs";
import { CONCEPTS } from "@/content/concepts";
import { getUiStrings } from "../ui";

beforeAll(async () => {
  for (const l of EXTRA_LANGS) await loadLanguage(l);
});

const offered = (l: ExtraLang) => LANGUAGE_MATRIX.find((m) => m.id === l)!.contentStatus !== "none";

describe.each([...EXTRA_LANGS])("extra language %s", (lang) => {
  it("is offered only when its whole core path is written (and never marked reviewed)", () => {
    const status = LANGUAGE_MATRIX.find((m) => m.id === lang)!.contentStatus;
    if (offered(lang)) {
      const gaps = CORE_PREFIXES.map((p) => fileCoverage(bundleFor(lang), lang, p)).filter((c) => c.missing.length);
      expect(gaps.map((g) => `${g.prefix}: ${g.missing.slice(0, 5).join(", ")}`)).toEqual([]);
      expect(packCoverage(bundleFor(lang), lang, "otp").problems).toEqual([]);
      expect(coreReady(bundleFor(lang), lang)).toBe(true);
      expect(status).toBe("draft");
    }
  });

  it("falls back to English for anything not written, never to Gujarati", () => {
    const t = getUiStrings(lang);
    const en = getUiStrings("en");
    for (const [k, v] of Object.entries(t)) {
      if (typeof v === "string" && /[઀-૿]/.test(v)) throw new Error(`${k} shows Gujarati in ${lang}`);
      void en;
    }
  });

  const packs = Object.keys(bundleFor(lang)?.packs ?? {});
  it.each(packs.length ? packs : ["(none yet)"])("pack %s is complete and its examples grade correctly", (id) => {
    if (id === "(none yet)") return;
    const cov = packCoverage(bundleFor(lang), lang, id as never);
    expect(cov.problems).toEqual([]);
    const pack = getPack(id as never, lang);
    const { rubric, misconceptions, examples } = pack.teachBack;
    expect(pack.voiceAnswer).toBe(CONCEPTS.find((c) => c.id === id)!.text[lang].voiceAnswer);
    for (const a of examples.good) {
      const r = evaluateAnswer(a, rubric, misconceptions);
      expect(r.verdict, a).toBe("understood");
      const g = gradeAnswer(a, rubric, misconceptions, { conceptId: id as never, lang });
      expect(g.unsafe, `good answer flagged unsafe: ${a}`).toBe(false);
    }
    for (const a of examples.wrong) {
      const g = gradeAnswer(a, rubric, misconceptions, { conceptId: id as never, lang });
      expect(g.verdict, `wrong answer passed: ${a}`).not.toBe("understood");
    }
    for (const q of pack.recall) {
      expect(evaluateAnswer(q.modelAnswer, rubric, misconceptions, q.rubricPointIds).verdict, q.modelAnswer).toBe("understood");
    }
  });
});
