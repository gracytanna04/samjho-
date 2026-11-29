// Builds the reviewer spreadsheet (docs/REVIEW_SHEET.csv): one row per text
// field of every content pack, Gujarati beside English, with its review status.
// Pure functions: easy to test; the CSV is written by reviewSheet.test.ts.

import { CONCEPTS } from "./concepts";
import { getPack } from "./packs";
import type { ConceptPack } from "./schema";

export type ReviewRow = {
  id: string;
  area: string;
  field: string;
  gujarati: string;
  english: string;
  status: string;
  reviewer_notes: string;
};

export const REVIEW_COLUMNS: (keyof ReviewRow)[] = ["id", "area", "field", "gujarati", "english", "status", "reviewer_notes"];

/** Every reviewable text field of a pack, as [field name, text]. */
function fields(p: ConceptPack): [string, string][] {
  return [
    ["title", p.title],
    ["tagline", p.tagline],
    ["definition", p.definition],
    ["simple", p.simple],
    ["analogy", p.analogy],
    ["story", p.story],
    ...p.alternatives.map((t, i): [string, string] => [`alternative_${i + 1}`, t]),
    ...p.facts.map((t, i): [string, string] => [`fact_${i + 1}`, t]),
    ...p.misunderstandings.flatMap((m, i): [string, string][] => [
      [`myth_${i + 1}`, m.myth],
      [`myth_${i + 1}_truth`, m.truth],
    ]),
    ["scenario_situation", p.scenario.situation],
    ["scenario_question", p.scenario.question],
    ["scenario_safe_answer", p.scenario.safeAnswer],
    ["teachback_question", p.teachBack.question],
    ...p.teachBack.rubric.flatMap((r): [string, string][] => [
      [`rubric_${r.id}_label`, r.label],
      [`rubric_${r.id}_explain`, r.explainIfMissing],
    ]),
    ...p.teachBack.misconceptions.map((m): [string, string] => [`misconception_${m.id}_correction`, m.correction]),
    ...p.recall.flatMap((r): [string, string][] => [
      [`recall_${r.id}_question`, r.question],
      [`recall_${r.id}_model_answer`, r.modelAnswer],
    ]),
    ...p.safetyNotes.map((t, i): [string, string] => [`safety_note_${i + 1}`, t]),
    ["voice_answer", p.voiceAnswer],
  ];
}

export function buildReviewRows(): ReviewRow[] {
  const rows: ReviewRow[] = [];
  for (const c of CONCEPTS) {
    const gu = getPack(c.id, "gu");
    const en = getPack(c.id, "en");
    const enFields = new Map(fields(en));
    for (const [field, text] of fields(gu)) {
      rows.push({
        id: `${c.id}.${field}`,
        area: c.id,
        field,
        gujarati: text,
        english: enFields.get(field) ?? "",
        status: gu.reviewStatus,
        reviewer_notes: "",
      });
    }
  }
  return rows;
}

/** RFC 4180 escaping: quote fields with commas, quotes or line breaks. */
export function csvEscape(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV text with a UTF-8 byte-order mark, so Excel shows Gujarati correctly. */
export function toCsv(rows: ReviewRow[]): string {
  const lines = [REVIEW_COLUMNS.join(","), ...rows.map((r) => REVIEW_COLUMNS.map((k) => csvEscape(r[k])).join(","))];
  return "﻿" + lines.join("\r\n") + "\r\n";
}
