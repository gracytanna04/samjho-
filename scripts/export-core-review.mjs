#!/usr/bin/env node
// Writes docs/CORE_REVIEW.csv: the ~60 core Gujarati strings (Home, Check, RUKO, OTP lesson) and the
// Hindi + Tamil lines shown in the demo video, for a native speaker to mark OK or Fix.
// Opens in Excel / Google Sheets. The reviewer fills only "ok_or_fix" and "suggestion".
//
//   node scripts/export-core-review.mjs [--site https://your-app.vercel.app]
//
// Read it back with scripts/import-core-review.mjs (shows a diff first).

import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "./lib/csv.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const siteIdx = args.indexOf("--site");
const SITE = (siteIdx >= 0 ? args[siteIdx + 1] : "https://YOUR-APP.vercel.app").replace(/\/$/, "");

export const CORE_COLUMNS = ["id", "language", "english", "text", "where_it_appears", "hear_link", "ok_or_fix", "suggestion", "source_hash"];

// Same hash the app uses for preview lines (src/i18n/extra/leaves.ts hashText).
export function hashText(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

const esc = (v) => (/[",\r\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const ROUTE = (where) => (where.match(/\((\/[^),\s]*)/) ?? [, "/"])[1];

// 1. Fresh Gujarati review sheet, so text and hashes are today's.
const exp = spawnSync("node", ["scripts/export-review-sheet.mjs"], { cwd: ROOT, encoding: "utf8" });
if (exp.status !== 0) { console.error("Could not export the review sheet:\n" + exp.stdout + exp.stderr); process.exit(1); }
const sheet = new Map(parseCsv(readFileSync(join(ROOT, "docs/REVIEW_SHEET.csv"), "utf8")).map((r) => [r.id, r]));
const core = JSON.parse(readFileSync(join(ROOT, "scripts/core-strings.json"), "utf8"));

const rows = [];
const missing = [];
for (const [where, ids] of Object.entries(core.gu)) {
  for (const id of ids) {
    const r = sheet.get(id);
    if (!r) { missing.push(id); continue; }
    rows.push({ id, language: "gu", english: r.english_source, text: r.gujarati_text, where_it_appears: where, hear_link: `${SITE}${ROUTE(where)}`, ok_or_fix: "", suggestion: "", source_hash: r.source_hash });
  }
}

// 2. Hindi + Tamil video lines: a hand-locked line if there is one, else the frozen machine line.
const locked = JSON.parse(readFileSync(join(ROOT, "src/i18n/extra/locked.json"), "utf8"));
const frozen = JSON.parse(readFileSync(join(ROOT, "src/i18n/extra/frozen.json"), "utf8"));
const simulated = JSON.stringify(locked).includes("PSEUDO");
if (simulated) console.warn("! locked.json holds simulated test lines: Hindi/Tamil rows are left empty. Restore it before exporting.");
for (const lang of core.video.langs) {
  for (const { part, path } of core.video.lines) {
    const id = `safety.${path}`;
    const en = sheet.get(id)?.english_source;
    if (!en) { missing.push(id); continue; }
    const h = hashText(en);
    const lk = simulated ? null : locked[lang]?.[part]?.[path];
    const fz = simulated ? null : frozen[lang]?.[part]?.[path];
    const line = lk?.h === h ? { t: lk.t, how: "locked by hand" } : fz?.h === h ? { t: fz.t, how: "machine translated" } : null;
    rows.push({
      id: `video.${lang}.${path}`,
      language: lang,
      english: en,
      text: line ? line.t : "(not translated yet: run the one-time translation first)",
      where_it_appears: `${core.video.where}${line ? ` · ${line.how}` : ""}`,
      hear_link: `${SITE}${core.video.route}`,
      ok_or_fix: "",
      suggestion: "",
      source_hash: h,
    });
  }
}

if (missing.length) { console.error("These core ids no longer exist (update scripts/core-strings.json): " + missing.join(", ")); process.exit(1); }
const out = "﻿" + [CORE_COLUMNS.join(","), ...rows.map((r) => CORE_COLUMNS.map((c) => esc(r[c])).join(","))].join("\r\n") + "\r\n";
writeFileSync(join(ROOT, "docs/CORE_REVIEW.csv"), out, "utf8");
const gu = rows.filter((r) => r.language === "gu").length;
console.log(`Wrote docs/CORE_REVIEW.csv: ${gu} Gujarati core strings + ${rows.length - gu} Hindi/Tamil video lines.`);
console.log(`Hear links point to ${SITE}${SITE.includes("YOUR-APP") ? " (pass --site <live link> once deployed)" : ""}.`);
