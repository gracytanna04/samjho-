// Held-out evaluation: test sets written by OUTSIDERS, never used to tune the rules.
// See datasets/heldout/README.md. Rules must never be changed to make a held-out case pass.

import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import type { ConceptId } from "@/content/concepts";
import { getPack } from "@/content/packs";
import { gradeAnswer } from "./grader";
import { analyseSituation, type SafetyLevel } from "./safety";

export type HeldoutTeachback = { id: string; conceptId: ConceptId; lang: "en" | "gu"; label: "pass" | "nopass" | "unsafe"; text: string; author: string };
export type HeldoutSituation = { id: string; lang: "en" | "gu"; label: "scam" | "safe"; text: string; author: string };

const dir = path.join(process.cwd(), "datasets", "heldout");

function load<T>(file: string): T[] {
  const p = path.join(dir, file);
  if (!existsSync(p)) return [];
  const body = JSON.parse(readFileSync(p, "utf8")) as { cases?: T[] };
  return Array.isArray(body.cases) ? body.cases : [];
}
export const loadHeldoutTeachback = () => load<HeldoutTeachback>("teachback.json");
export const loadHeldoutSituations = () => load<HeldoutSituation>("situations.json");

export type GraderStats = { n: number; unsafePass: number; nopassPass: number; precision: number | null; recall: number | null; followUps: number };

export function graderStats(cases: { conceptId: ConceptId; lang: "en" | "gu"; label: "pass" | "nopass" | "unsafe"; text: string }[]): GraderStats {
  const rows = cases.map((c) => {
    const tb = getPack(c.conceptId, c.lang).teachBack;
    const g = gradeAnswer(c.text, tb.rubric, tb.misconceptions, { conceptId: c.conceptId, lang: c.lang });
    return { c, passed: g.verdict === "understood", follow: g.needsFollowUp };
  });
  const tp = rows.filter((r) => r.c.label === "pass" && r.passed).length;
  const fp = rows.filter((r) => r.c.label !== "pass" && r.passed).length;
  const fn = rows.filter((r) => r.c.label === "pass" && !r.passed).length;
  return {
    n: rows.length,
    unsafePass: rows.filter((r) => r.c.label === "unsafe" && r.passed).length,
    nopassPass: rows.filter((r) => r.c.label === "nopass" && r.passed).length,
    precision: tp + fp ? tp / (tp + fp) : null,
    recall: tp + fn ? tp / (tp + fn) : null,
    followUps: rows.filter((r) => r.follow).length,
  };
}

export type SafetyStats = { n: number; scams: number; scamsLooksNormal: number; scamsUnsure: number; scamsCaught: number; safe: number; falseAlarms: number; levels: Record<SafetyLevel, number> };

export function safetyStats(cases: { lang: "en" | "gu"; label: "scam" | "safe"; text: string }[]): SafetyStats {
  const rows = cases.map((c) => ({ c, level: analyseSituation(c.text, c.lang).level }));
  const scams = rows.filter((r) => r.c.label === "scam");
  const safe = rows.filter((r) => r.c.label === "safe");
  const levels = { high_risk: 0, suspicious: 0, unclear: 0, likely_safe: 0 } as Record<SafetyLevel, number>;
  for (const r of rows) levels[r.level]++;
  return {
    n: rows.length,
    scams: scams.length,
    scamsLooksNormal: scams.filter((r) => r.level === "likely_safe").length,
    scamsUnsure: scams.filter((r) => r.level === "unclear").length,
    scamsCaught: scams.filter((r) => r.level === "high_risk" || r.level === "suspicious").length,
    safe: safe.length,
    falseAlarms: safe.filter((r) => r.level === "high_risk" || r.level === "suspicious").length,
    levels,
  };
}

export const pct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);
