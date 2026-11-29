import { describe, expect, it } from "vitest";
import { PACKS, getPack } from "./index";
import { CONCEPTS } from "../concepts";
import { evaluateAnswer } from "@/engine/evaluate";

const LANGS = ["gu", "en"] as const;

describe.each(CONCEPTS.map((c) => c.id))("pack %s", (id) => {
  describe.each(LANGS)("%s", (lang) => {
    const pack = getPack(id, lang);
    const { rubric, misconceptions, examples } = pack.teachBack;

    it("has the right id and complete fields", () => {
      expect(pack.id).toBe(id);
      for (const field of ["title", "tagline", "definition", "simple", "analogy", "story", "voiceAnswer"] as const) {
        expect(pack[field].trim().length, field).toBeGreaterThan(0);
      }
      expect(pack.scenario.situation && pack.scenario.question && pack.scenario.safeAnswer).toBeTruthy();
      expect(pack.teachBack.question.trim().length).toBeGreaterThan(0);
      expect(pack.reviewed).toBe(false);
    });

    it("meets minimum content counts", () => {
      expect(pack.alternatives.length).toBeGreaterThanOrEqual(2);
      expect(pack.facts.length).toBeGreaterThanOrEqual(3);
      expect(pack.misunderstandings.length).toBeGreaterThanOrEqual(2);
      expect(pack.recall.length).toBeGreaterThanOrEqual(2);
      expect(rubric.length).toBeGreaterThanOrEqual(2);
      expect(rubric.some((p) => p.required)).toBe(true);
      expect(misconceptions.length).toBeGreaterThanOrEqual(1);
      expect(pack.safetyNotes.length).toBeGreaterThan(0);
      for (const p of rubric) expect(p.explainIfMissing.trim().length).toBeGreaterThan(0);
    });

    it("voiceAnswer matches the Talk to Samjho answer", () => {
      const concept = CONCEPTS.find((c) => c.id === id)!;
      expect(pack.voiceAnswer).toBe(concept.text[lang].voiceAnswer);
    });

    it.each(examples.good)("good answer is understood: %s", (answer) => {
      const r = evaluateAnswer(answer, rubric, misconceptions);
      expect(r.misconceptions.map((m) => m.id)).toEqual([]);
      expect(r.verdict).toBe("understood");
    });

    it.each(examples.partial)("partial answer is partial: %s", (answer) => {
      expect(evaluateAnswer(answer, rubric, misconceptions).verdict).toBe("partial");
    });

    it.each(examples.wrong)("wrong answer is not understood and flags a misconception: %s", (answer) => {
      const r = evaluateAnswer(answer, rubric, misconceptions);
      expect(r.verdict).not.toBe("understood");
      expect(r.misconceptions.length).toBeGreaterThan(0);
    });

    it("recall questions reference real rubric points and model answers pass", () => {
      for (const q of pack.recall) {
        for (const pid of q.rubricPointIds) expect(rubric.map((p) => p.id)).toContain(pid);
        const r = evaluateAnswer(q.modelAnswer, rubric, misconceptions, q.rubricPointIds);
        expect(r.verdict, `${q.id}: ${q.modelAnswer}`).toBe("understood");
      }
    });
  });
});

describe("PACKS", () => {
  it("covers every concept in both languages", () => {
    expect(Object.keys(PACKS).sort()).toEqual(CONCEPTS.map((c) => c.id).sort());
  });

  it("gu and en packs share rubric point ids", () => {
    for (const c of CONCEPTS) {
      const gu = PACKS[c.id].gu.teachBack.rubric.map((p) => p.id);
      const en = PACKS[c.id].en.teachBack.rubric.map((p) => p.id);
      expect(gu).toEqual(en);
    }
  });
});
