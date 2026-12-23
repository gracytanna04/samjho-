// Builds the reviewer spreadsheet (docs/REVIEW_SHEET.csv): EVERY Gujarati string
// and lesson, beside its English source, with context and review status.
// Reviewers fill in reviewer / status / comment (and may edit gujarati_text);
// scripts/import-review-sheet.mjs shows a diff and applies approved rows.

import { CONCEPTS } from "./concepts";
import { PACKS } from "./packs";
import { packTextFields } from "./packText";
import { STORIES_DRAFT } from "./stories";
import { LEDGER, isApproved, requiredStatus, type Ledger } from "./reviewOverrides";
import { reviewHash } from "./reviewHash";
import type { Clearance } from "./contentGate";
import { UI_GU_DRAFT, getUiStrings } from "@/i18n/ui";
import { LEARNING_GU_DRAFT, getLearningStrings } from "@/i18n/learning";
import { SAFETY_GU_DRAFT, SAFETY_STRINGS, SAFETY_EXAMPLES, SAFETY_EXAMPLES_GU_DRAFT } from "@/i18n/safety";
import { FAMILY_GU_DRAFT, getFamilyStrings } from "@/i18n/family";
import { CONVERSATION_GU_DRAFT, CONVERSATION_STRINGS } from "@/i18n/conversation";
import { TALK_GU_DRAFT, TALK_STRINGS } from "@/i18n/talk";
import { COMPANION_GU_DRAFT, COMPANION_STRINGS } from "@/i18n/companion";
import { BACKUP_GU_DRAFT, getBackupStrings } from "@/i18n/backup";
import { METRICS_GU_DRAFT, METRICS_STRINGS } from "@/i18n/metrics";
import { DEMO_GU_DRAFT, DEMO_STRINGS } from "@/i18n/demo";
import { PERSONAL_STRINGS_GU_DRAFT, getPersonalStrings } from "@/i18n/personal";
import { personalForReview } from "./personal";
import { EASY_GU_DRAFT, EASY_STRINGS } from "@/i18n/easy";
import { FOLLOWUP_GU_DRAFT, FOLLOWUP_STRINGS } from "@/i18n/followups";
import { BASICS_GU_DRAFT, BASICS_STRINGS } from "@/i18n/basics";
import { SCAN_GU_DRAFT, SCAN_STRINGS } from "@/i18n/scan";
import { ELDER_GU_DRAFT, ELDER_STRINGS } from "@/i18n/elder";

export type ReviewRow = {
  id: string;
  english_source: string;
  gujarati_text: string;
  context: string;
  reviewer: string;
  status: string;
  comment: string;
  source_hash: string;
};

export const REVIEW_COLUMNS: (keyof ReviewRow)[] = ["id", "english_source", "gujarati_text", "context", "reviewer", "status", "comment", "source_hash"];

/** Templates (functions) are shown with placeholders {1}, {2}… so reviewers see the wording. */
function render(v: unknown): string | null {
  if (typeof v === "string") return v;
  if (typeof v === "function") {
    try {
      const out = (v as (...a: unknown[]) => unknown)("{1}", "{2}", "{3}");
      return typeof out === "string" ? out : null;
    } catch {
      return null;
    }
  }
  return null;
}

/** Flattens an object into id → value, including function templates. */
export function flatten(obj: unknown, prefix: string): Map<string, unknown> {
  const out = new Map<string, unknown>();
  const walk = (v: unknown, id: string) => {
    if (typeof v === "string" || typeof v === "function") out.set(id, v);
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${id}.${i}`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${id}.${k}`);
  };
  walk(obj, prefix);
  return out;
}

export const STRING_FILES: { prefix: string; label: string; gu: unknown; en: unknown }[] = [
  { prefix: "ui", label: "App text", gu: UI_GU_DRAFT, en: getUiStrings("en") },
  { prefix: "companion", label: "Daily companion", gu: COMPANION_GU_DRAFT, en: COMPANION_STRINGS.en },
  { prefix: "learning", label: "Lessons (app text)", gu: LEARNING_GU_DRAFT, en: getLearningStrings("en") },
  { prefix: "conversation", label: "Voice conversation (spoken)", gu: CONVERSATION_GU_DRAFT, en: CONVERSATION_STRINGS.en },
  { prefix: "talk", label: "Talk screen", gu: TALK_GU_DRAFT, en: TALK_STRINGS.en },
  { prefix: "safety", label: "SAFETY check and RUKO (needs banking review)", gu: SAFETY_GU_DRAFT, en: SAFETY_STRINGS.en },
  { prefix: "safety.followup", label: "Teach-back follow-up questions (needs banking review)", gu: FOLLOWUP_GU_DRAFT, en: FOLLOWUP_STRINGS.en },
  { prefix: "safety.basics", label: "Plainest answers and bank words (needs banking review)", gu: BASICS_GU_DRAFT, en: BASICS_STRINGS.en },
  { prefix: "safety.examples", label: "SAFETY example situations (needs banking review)", gu: SAFETY_EXAMPLES_GU_DRAFT, en: SAFETY_EXAMPLES.en },
  { prefix: "scan", label: "SAFETY verdicts and message check (needs banking review)", gu: SCAN_GU_DRAFT, en: SCAN_STRINGS.en },
  { prefix: "family", label: "Family voice", gu: FAMILY_GU_DRAFT, en: getFamilyStrings("en") },
  { prefix: "backup", label: "Backup and family summary", gu: BACKUP_GU_DRAFT, en: getBackupStrings("en") },
  { prefix: "metrics", label: "My learning page", gu: METRICS_GU_DRAFT, en: METRICS_STRINGS.en },
  { prefix: "demo", label: "Judge demo page", gu: DEMO_GU_DRAFT, en: DEMO_STRINGS.en },
  { prefix: "personal", label: "Lessons with your people (app text)", gu: PERSONAL_STRINGS_GU_DRAFT, en: getPersonalStrings("en") },
  { prefix: "personal.story", label: "Lesson stories told with a family member's name (needs banking review)", gu: personalForReview("gu"), en: personalForReview("en") },
  { prefix: "easy", label: "Help for people new to phones: Home word, spoken Home tour, copying a message", gu: EASY_GU_DRAFT, en: EASY_STRINGS.en },
  { prefix: "elder", label: "Comfort controls, menu, Where am I? (core path)", gu: ELDER_GU_DRAFT, en: ELDER_STRINGS.en },
];

const PACK_FIELD_LABEL: [RegExp, string][] = [
  [/\.(simple|analogy|story|voice_answer)$/, "spoken explanation"],
  [/\.teachback_question$|recall_.*_question$/, "question asked aloud"],
  [/rubric_.*_label$/, "feedback point"],
  [/model_answer$/, "example answer (used in tests)"],
  [/myth_/, "common misunderstanding"],
  [/safety_note_/, "safety note"],
];

function blankRow(id: string, english: string, gujarati: string, context: string, ledger: Ledger): ReviewRow {
  const e = ledger[id];
  const valid = e && e.sourceHash === reviewHash(gujarati);
  return {
    id,
    english_source: english,
    gujarati_text: valid && e.text ? e.text : gujarati,
    context: `${context}${requiredStatus(id) === "banking_reviewed" ? " · needs banking_reviewed" : ""}`,
    reviewer: valid ? e.reviewer : "",
    status: valid ? e.status : "draft",
    comment: valid ? (e.comment ?? "") : "",
    source_hash: reviewHash(gujarati),
  };
}

export function buildReviewRows(ledger: Ledger = LEDGER): ReviewRow[] {
  const rows: ReviewRow[] = [];
  for (const c of CONCEPTS) {
    const en = new Map(packTextFields(PACKS[c.id].en));
    for (const [id, text] of packTextFields(PACKS[c.id].gu)) {
      const kind = PACK_FIELD_LABEL.find(([re]) => re.test(id))?.[1] ?? "lesson text";
      rows.push(blankRow(id, en.get(id) ?? "", text, `Lesson "${PACKS[c.id].en.title}" · ${kind}`, ledger));
    }
  }
  for (const st of STORIES_DRAFT) {
    const en = flatten(st.text.en, `stories.${st.id}`);
    for (const [id, v] of flatten(st.text.gu, `stories.${st.id}`)) {
      rows.push(blankRow(id, render(en.get(id)) ?? "", render(v) ?? "", `Scam story "${st.text.en.title}" (read aloud)`, ledger));
    }
  }
  for (const f of STRING_FILES) {
    const en = flatten(f.en, f.prefix);
    for (const [id, v] of flatten(f.gu, f.prefix)) {
      if (f.prefix === "safety" && (id.startsWith("safety.examples") || id.startsWith("safety.followup"))) continue;
      const text = render(v);
      if (text === null || !text.trim()) continue;
      const template = typeof v === "function" ? " · template: {1} {2} are filled in by the app; wording edits need a code change" : "";
      rows.push(blankRow(id, render(en.get(id)) ?? "", text, `${f.label}${template}`, ledger));
    }
  }
  return rows;
}

/** Raw draft text of every row, by id. */
function drafts(): Map<string, string> {
  const m = new Map<string, string>();
  for (const c of CONCEPTS) for (const [id, t] of packTextFields(PACKS[c.id].gu)) m.set(id, t);
  for (const st of STORIES_DRAFT) for (const [id, v] of flatten(st.text.gu, `stories.${st.id}`)) m.set(id, render(v) ?? "");
  for (const f of STRING_FILES) for (const [id, v] of flatten(f.gu, f.prefix)) if (!m.has(id)) m.set(id, render(v) ?? "");
  return m;
}

/** Which Gujarati content is approved (drives the production gate). */
export function computeClearance(ledger: Ledger = LEDGER): Clearance {
  const rows = buildReviewRows(ledger);
  const d = drafts();
  const ok = (r: ReviewRow) => isApproved(r.id, d.get(r.id) ?? "", ledger);
  const packs: Record<string, boolean> = {};
  for (const c of CONCEPTS) packs[c.id] = rows.filter((r) => r.id.startsWith(`pack.${c.id}.`)).every(ok);
  const other = rows.filter((r) => !r.id.startsWith("pack."));
  // Each row belongs to the most specific registered prefix ("safety.followup" before "safety").
  const prefixes = [...STRING_FILES.map((f) => f.prefix), "stories"].sort((a, b) => b.length - a.length);
  const owner = (id: string) => prefixes.find((p) => id.startsWith(`${p}.`));
  const files: Record<string, boolean> = {};
  for (const p of prefixes) {
    const mine = other.filter((r) => owner(r.id) === p);
    files[p] = mine.length > 0 && mine.every(ok);
  }
  return { uiCleared: other.every(ok), packs, files, reviewedRows: rows.filter(ok).length, totalRows: rows.length };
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

