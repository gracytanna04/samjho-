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

    it("says when its facts were last checked (null = not checked yet)", () => {
      expect("lastChecked" in pack).toBe(true);
      if (pack.lastChecked !== null) expect(pack.lastChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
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

describe("UPI collect lesson reflects NPCI's 1 October 2025 change (P1.3)", () => {
  const en = getPack("upi-collect", "en");
  it("says person-to-person collect requests stopped, and what is still a risk", () => {
    const all = [en.definition, en.simple, ...en.facts].join(" ");
    expect(all).toMatch(/1 October 2025/);
    expect(all).toMatch(/person-to-person/i);
    expect(all).toMatch(/business/i);
    expect(all).toMatch(/fake 'Pay' screen/i);
    expect(en.lastChecked).toMatch(/^2026-/);
  });
  it("Gujarati draft mentions the change too", () => {
    const gu = getPack("upi-collect", "gu");
    expect([gu.definition, gu.simple, ...gu.facts].join(" ")).toMatch(/2025/);
  });
});
