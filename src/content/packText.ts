// The reviewable (displayed or spoken) text fields of a concept pack, with
// stable ids such as "pack.otp.simple" or "pack.otp.rubric_never_share_label".
// Keyword rules, ids and test examples are NOT reviewable text and are left alone.

import type { ConceptPack } from "./schema";

type Fn = (id: string, text: string) => string;

/** Returns a copy of the pack with fn applied to every reviewable text field. */
export function mapPackText(p: ConceptPack, fn: Fn): ConceptPack {
  const id = (field: string) => `pack.${p.id}.${field}`;
  const f = (field: string, text: string) => fn(id(field), text);
  return {
    ...p,
    title: f("title", p.title),
    tagline: f("tagline", p.tagline),
    definition: f("definition", p.definition),
    simple: f("simple", p.simple),
    analogy: f("analogy", p.analogy),
    story: f("story", p.story),
    alternatives: p.alternatives.map((t, i) => f(`alternative_${i + 1}`, t)),
    facts: p.facts.map((t, i) => f(`fact_${i + 1}`, t)),
    misunderstandings: p.misunderstandings.map((m, i) => ({ myth: f(`myth_${i + 1}`, m.myth), truth: f(`myth_${i + 1}_truth`, m.truth) })),
    scenario: {
      situation: f("scenario_situation", p.scenario.situation),
      question: f("scenario_question", p.scenario.question),
      safeAnswer: f("scenario_safe_answer", p.scenario.safeAnswer),
    },
    teachBack: {
      ...p.teachBack,
      question: f("teachback_question", p.teachBack.question),
      rubric: p.teachBack.rubric.map((r) => ({ ...r, label: f(`rubric_${r.id}_label`, r.label), explainIfMissing: f(`rubric_${r.id}_explain`, r.explainIfMissing) })),
      misconceptions: p.teachBack.misconceptions.map((m) => ({ ...m, correction: f(`misconception_${m.id}_correction`, m.correction) })),
    },
    recall: p.recall.map((r) => ({ ...r, question: f(`recall_${r.id}_question`, r.question), modelAnswer: f(`recall_${r.id}_model_answer`, r.modelAnswer) })),
    safetyNotes: p.safetyNotes.map((t, i) => f(`safety_note_${i + 1}`, t)),
    voiceAnswer: f("voice_answer", p.voiceAnswer),
  };
}

/** Every reviewable field as [id, text], in display order. */
export function packTextFields(p: ConceptPack): [string, string][] {
  const out: [string, string][] = [];
  mapPackText(p, (id, text) => {
    out.push([id, text]);
    return text;
  });
  return out;
}
