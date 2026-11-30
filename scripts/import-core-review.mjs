#!/usr/bin/env node
// Reads back a filled-in docs/CORE_REVIEW.csv. ALWAYS shows a diff first; writes only with --apply.
//
//   node scripts/import-core-review.mjs reviewed.csv --reviewer "AB"            # dry run: show what would change
//   node scripts/import-core-review.mjs reviewed.csv --reviewer "AB" --apply    # save
//
// ok_or_fix column: "OK" (the line is right) or "Fix" (use the suggestion column). Empty rows are skipped.
//  - Gujarati rows go through scripts/import-review-sheet.mjs, which records them in
//    src/content/review-ledger.json as native_reviewed (a "Fix" stores the suggestion as the approved text).
//    Safety lines also need banking_reviewed before production shows them as reviewed.
//  - Hindi/Tamil video rows: an OK on a hand-locked line adds nativeCheckedBy to src/i18n/extra/locked.json.
//    A Fix is printed for you to copy into the lock sheet (docs/safety-lock/<lang>.md), then re-run lock-safety.
//    Every result is also written to docs/HI_TA_NATIVE_CHECK.md.
// Reviewer = initials or first name only.

import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { parseCsv } from "./lib/csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--reviewer");
const apply = args.includes("--apply");
const reviewer = (args[args.indexOf("--reviewer") + 1] ?? "").trim();
if (!file || !args.includes("--reviewer") || !reviewer || reviewer.startsWith("--")) {
  console.error('Usage: node scripts/import-core-review.mjs <reviewed.csv> --reviewer "AB" [--apply]');
  process.exit(2);
}

function hashText(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
const verdict = (v) => {
  const s = (v ?? "").trim().toLowerCase();
  if (!s) return null;
  if (["ok", "✓", "yes", "હા", "ठीक", "सही"].includes(s)) return "ok";
  if (["fix", "✗", "no", "change", "સુધારો", "ठीक करें"].includes(s)) return "fix";
  return "unknown";
};

const rows = parseCsv(readFileSync(file, "utf8"));
const errors = [];
const gu = [];
const hiTa = [];
for (const r of rows) {
  const v = verdict(r.ok_or_fix);
  if (!v) continue;
  if (v === "unknown") { errors.push(`${r.id}: ok_or_fix "${r.ok_or_fix}" should be OK or Fix`); continue; }
  if (v === "fix" && !r.suggestion?.trim()) { errors.push(`${r.id}: marked Fix but the suggestion is empty`); continue; }
  (r.language === "gu" ? gu : hiTa).push({ ...r, v });
}

// --- Gujarati: hand over to the existing review importer (it checks hashes and shows the diff). ---
let guStatus = 0;
if (gu.length) {
  const head = ["id", "english_source", "gujarati_text", "context", "reviewer", "status", "comment", "source_hash"];
  const esc = (v) => (/[",\r\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const body = gu.map((r) => [r.id, r.english, r.v === "fix" ? r.suggestion.trim() : r.text, r.where_it_appears, reviewer, "native_reviewed", r.v === "fix" ? "core review: fixed" : "core review: OK", r.source_hash].map(esc).join(","));
  const tmp = join(mkdtempSync(join(tmpdir(), "samjho-core-")), "core-as-review-sheet.csv");
  writeFileSync(tmp, "﻿" + [head.join(","), ...body].join("\r\n") + "\r\n");
  console.log(`\n== Gujarati: ${gu.filter((r) => r.v === "ok").length} OK, ${gu.filter((r) => r.v === "fix").length} Fix ==`);
  const run = spawnSync("node", ["scripts/import-review-sheet.mjs", tmp, ...(apply ? ["--apply"] : [])], { cwd: ROOT, stdio: "inherit" });
  guStatus = run.status ?? 1;
}

// --- Hindi / Tamil video lines ---
const lockedPath = join(ROOT, "src/i18n/extra/locked.json");
const locked = JSON.parse(readFileSync(lockedPath, "utf8"));
const log = [];
if (hiTa.length) console.log(`\n== Hindi/Tamil video lines: ${hiTa.length} marked ==`);
for (const r of hiTa) {
  const path = r.id.replace(/^video\.(hi|ta)\./, "");
  const lang = r.language;
  if (/^\(not translated yet/.test(r.text)) { errors.push(`${r.id}: there was no ${lang} text yet when this sheet was exported`); continue; }
  if (hashText(r.english) !== r.source_hash) { errors.push(`${r.id}: the English changed since export; send a fresh sheet`); continue; }
  const lk = locked[lang]?.["str:safety"]?.[path];
  const lockedNow = lk && lk.h === r.source_hash;
  if (r.v === "ok") {
    console.log(`  ✓ ${r.id}${lockedNow ? " (locked line: will add nativeCheckedBy)" : " (machine line: OK noted; lock it with lock-safety.mjs to make it the fixed safety line)"}`);
  } else {
    console.log(`  ~ ${r.id}\n      - ${r.text}\n      + ${r.suggestion.trim()}\n      → copy the + line into docs/safety-lock/${lang}.md, tick it, then: node scripts/lock-safety.mjs ${lang} --checked-by "${reviewer}"`);
  }
  log.push(`| ${new Date().toISOString().slice(0, 10)} | ${lang} | ${path} | ${r.v === "ok" ? "OK" : "Fix"} | ${r.v === "fix" ? r.suggestion.trim().replace(/\|/g, "/") : ""} | ${reviewer} |`);
  if (apply && r.v === "ok" && lockedNow) lk.nativeCheckedBy = `${reviewer} ${new Date().toISOString().slice(0, 10)}`;
}

for (const e of errors) console.log(`  ! ${e}`);
if (errors.length) { console.log(`\n${errors.length} problem(s). Fix them and run again. Hindi/Tamil changes were not written.`); process.exit(1); }
if (!apply) { console.log("\nDry run: nothing written. Add --apply to save."); process.exit(guStatus); }
if (hiTa.length) {
  writeFileSync(lockedPath, JSON.stringify(locked, null, 2) + "\n");
  const md = join(ROOT, "docs/HI_TA_NATIVE_CHECK.md");
  const head = "# Hindi and Tamil video lines: native-speaker check\n\nWritten by scripts/import-core-review.mjs. One row per line checked.\n\n| Date | Lang | Line | Result | Suggestion | Reviewer |\n| --- | --- | --- | --- | --- | --- |\n";
  writeFileSync(md, (existsSync(md) ? readFileSync(md, "utf8") : head) + log.join("\n") + "\n");
  console.log("Saved Hindi/Tamil results to docs/HI_TA_NATIVE_CHECK.md.");
}
process.exit(guStatus);
