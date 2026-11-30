#!/usr/bin/env node
// Summarises CONSENTED study CSVs (exported from researcher mode, ?study=1) into
// the ```json samjho-evidence block of docs/USER_TEST_RESULTS.md (the only source
// /demo reads, via scripts/sync-evidence.mjs) and prints a markdown table.
// Only include CSVs of participants who consented.
//
//   node scripts/summarise-study.mjs study/*.csv            # print the summary
//   node scripts/summarise-study.mjs study/*.csv --write    # also update the block + evidence.json
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const write = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) { console.error("Usage: node scripts/summarise-study.mjs <csv...> [--write]"); process.exit(2); }

const rows = files.flatMap((f) => {
  const [head, ...lines] = readFileSync(f, "utf8").trim().split(/\r?\n/);
  const cols = head.split(",");
  return lines.map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
});
// Only participants whose CSV has a consent row (given on the phone, read aloud) are counted.
const consented = new Set(rows.filter((r) => r.record === "consent").map((r) => r.participant));
const dropped = [...new Set(rows.map((r) => r.participant).filter((p) => p && !consented.has(p)))];
if (dropped.length) console.log(`Left out (no consent row in their CSV): ${dropped.join(", ")}\n`);
const kept = rows.filter((r) => consented.has(r.participant));
rows.length = 0;
rows.push(...kept);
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
// "Next day" recall: asked 12 hours to 2.5 days after learning (the session's follow-up visit).
const day3 = recalls.filter((r) => Number(r.days_since_learned) >= 0.5 && Number(r.days_since_learned) < 2.5);
// Comfort score: the 5-question smiley survey, 0–100 (a short SUS-style score, not the 10-item SUS).
const susRows = rows.filter((r) => r.record === "sus" && r.comfort_score !== "" && Number.isFinite(Number(r.comfort_score)));
const susMean = susRows.length ? Math.round((susRows.reduce((n, r) => n + Number(r.comfort_score), 0) / susRows.length) * 10) / 10 : null;
const summary = {
  note: "Written by scripts/summarise-study.mjs from CONSENTED study CSVs only. Never edit by hand. Zero sessions = nothing to claim yet.",
  updatedAt: new Date().toISOString().slice(0, 10),
  participants: participants.length,
  tasks: byTask,
  teachBackPassRate: pct(tb.filter((r) => r.teachback_passed === "true").length, tb.length),
  recallDay3PassRate: pct(day3.filter((r) => r.recall_passed === "true").length, day3.length),
  recallDay3N: day3.length,
  susMean,
  susN: susRows.length,
};

console.log(`Participants: ${participants.length} (${participants.join(", ")}) · n is small: not statistically significant\n`);
console.log("| Participant | Task | Done | Seconds | Retries | \"Don't understand\" | Teach-back score |");
console.log("| --- | --- | --- | --- | --- | --- | --- |");
for (const r of tasks) console.log(`| ${r.participant} | ${r.task} | ${r.outcome === "completed" ? "yes" : "no"} | ${r.seconds} | ${r.retries} | ${r.dont_understand} | ${r.teachback_score} |`);
console.log(`\nTeach-back pass rate: ${summary.teachBackPassRate ?? "—"}% · Next-day recall: ${summary.recallDay3PassRate ?? "—"}% (n = ${day3.length}) · Comfort score: ${susMean ?? "—"}/100 (n = ${susRows.length})`);
if (write) {
  const mdUrl = new URL("../docs/USER_TEST_RESULTS.md", import.meta.url);
  const md = readFileSync(mdUrl, "utf8");
  const m = md.match(/```json samjho-evidence\n([\s\S]*?)\n```/);
  if (!m) { console.error("No samjho-evidence block in docs/USER_TEST_RESULTS.md"); process.exit(1); }
  const old = JSON.parse(m[1]);
  const core = ["lesson", "teachback", "safety"].map((t) => byTask[t]);
  const coreN = core.reduce((n, t) => n + t.n, 0);
  const block = {
    ...old, // quotes and resultsBy come from the paper notes and stay as typed
    participants: participants.length,
    taskSuccessPct: pct(core.reduce((n, t) => n + t.completed, 0), coreN),
    taskSuccessN: coreN,
    recallDay3Pct: summary.recallDay3PassRate,
    recallDay3N: day3.length,
    ...(susRows.length ? { susMean, susN: susRows.length } : {}),
    updatedAt: summary.updatedAt,
  };
  let out = md.replace(m[0], "```json samjho-evidence\n" + JSON.stringify(block, null, 2) + "\n```");
  // The per-task table, between markers (replaced on every merge).
  const table = [
    "<!-- study-table:start (written by scripts/merge-study.mjs; do not edit by hand) -->",
    `**Small sample: n = ${participants.length}, not statistically significant.** Updated ${summary.updatedAt}.`,
    "",
    "| Task | Tried | Finished without help | Median seconds | Median retries | \"Don't understand\" |",
    "| --- | --- | --- | --- | --- | --- |",
    ...Object.entries(byTask).map(([t, v]) => `| ${t} | ${v.n} | ${v.completed} | ${v.medianSeconds ?? "—"} | ${v.medianRetries ?? "—"} | ${v.dontUnderstand} |`),
    "",
    `Teach-back pass rate: ${summary.teachBackPassRate ?? "—"}% · Next-day recall: ${summary.recallDay3PassRate ?? "—"}% (n = ${day3.length}) · Comfort score (5 smiley questions, 0–100): ${susMean ?? "—"} (n = ${susRows.length})`,
    "<!-- study-table:end -->",
  ].join("\n");
  out = /<!-- study-table:start[\s\S]*?<!-- study-table:end -->/.test(out)
    ? out.replace(/<!-- study-table:start[\s\S]*?<!-- study-table:end -->/, table)
    : out.replace("## Participants", table + "\n\n## Participants");
  writeFileSync(mdUrl, out);
  execFileSync(process.execPath, [new URL("./sync-evidence.mjs", import.meta.url).pathname], { stdio: "inherit" });
  console.log("\nUpdated docs/USER_TEST_RESULTS.md and src/content/evidence.json (rebuild to show it on /demo).");
}
