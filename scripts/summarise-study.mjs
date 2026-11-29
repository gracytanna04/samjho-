#!/usr/bin/env node
// Summarises CONSENTED study CSVs (exported from researcher mode, ?study=1) into
// src/content/evidence.json (shown on /demo) and a markdown table for
// docs/USER_TEST_RESULTS.md. Only include CSVs of participants who consented.
//
//   node scripts/summarise-study.mjs study/*.csv            # print the summary
//   node scripts/summarise-study.mjs study/*.csv --write    # also update evidence.json
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const write = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) { console.error("Usage: node scripts/summarise-study.mjs <csv...> [--write]"); process.exit(2); }

const rows = files.flatMap((f) => {
  const [head, ...lines] = readFileSync(f, "utf8").trim().split(/\r?\n/);
  const cols = head.split(",");
  return lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
});
const participants = [...new Set(rows.map((r) => r.participant).filter(Boolean))].sort();
const tasks = rows.filter((r) => r.record === "task");
const recalls = rows.filter((r) => r.record === "recall");
const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
const median = (xs) => { const s = xs.sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

const byTask = {};
for (const t of ["lesson", "teachback", "safety", "recall_day3"]) {
  const mine = tasks.filter((r) => r.task === t);
  byTask[t] = {
    n: mine.length,
    completed: mine.filter((r) => r.outcome === "completed").length,
    medianSeconds: median(mine.map((r) => Number(r.seconds)).filter(Number.isFinite)),
    medianRetries: median(mine.map((r) => Number(r.retries)).filter(Number.isFinite)),
    dontUnderstand: mine.reduce((n, r) => n + Number(r.dont_understand || 0), 0),
  };
}
const tb = tasks.filter((r) => r.teachback_passed !== "");
const day3 = recalls.filter((r) => Number(r.days_since_learned) >= 2 && Number(r.days_since_learned) < 5);
const summary = {
  note: "Written by scripts/summarise-study.mjs from CONSENTED study CSVs only. Never edit by hand. Zero sessions = nothing to claim yet.",
  updatedAt: new Date().toISOString().slice(0, 10),
  participants: participants.length,
  tasks: byTask,
  teachBackPassRate: pct(tb.filter((r) => r.teachback_passed === "true").length, tb.length),
  recallDay3PassRate: pct(day3.filter((r) => r.recall_passed === "true").length, day3.length),
  recallDay3N: day3.length,
};

console.log(`Participants: ${participants.length} (${participants.join(", ")}) · n is small: not statistically significant\n`);
console.log("| Participant | Task | Done | Seconds | Retries | \"Don't understand\" | Teach-back score |");
console.log("| --- | --- | --- | --- | --- | --- | --- |");
for (const r of tasks) console.log(`| ${r.participant} | ${r.task} | ${r.outcome === "completed" ? "yes" : "no"} | ${r.seconds} | ${r.retries} | ${r.dont_understand} | ${r.teachback_score} |`);
console.log(`\nTeach-back pass rate: ${summary.teachBackPassRate ?? "—"}% · Day-3 recall: ${summary.recallDay3PassRate ?? "—"}% (n = ${day3.length})`);
if (write) {
  writeFileSync(new URL("../src/content/evidence.json", import.meta.url), JSON.stringify(summary, null, 2) + "\n");
  console.log("\nWrote src/content/evidence.json (rebuild to show it on /demo).");
}
