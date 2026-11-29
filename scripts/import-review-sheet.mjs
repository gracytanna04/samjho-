#!/usr/bin/env node
// Imports reviewer edits from a filled-in copy of docs/REVIEW_SHEET.csv.
// ALWAYS shows a diff first. Nothing is written unless you add --apply.
//
//   node scripts/import-review-sheet.mjs reviewed.csv            # show what would change
//   node scripts/import-review-sheet.mjs reviewed.csv --apply    # write src/content/review-ledger.json
//
// Rules:
//   - status must be draft, native_reviewed or banking_reviewed; reviewed rows need a reviewer (initials).
//   - Safety rows (lessons, safety, stories) only count in production once banking_reviewed.
//   - A row whose source_hash no longer matches today's draft is SKIPPED (the draft changed after export:
//     send the reviewer the fresh sheet).
//   - Edited text is stored as the approved version; the draft in the code is not touched.
// After --apply, the sheet and src/content/review-clearance.json are regenerated.

import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [file, ...flags] = process.argv.slice(2);
const apply = flags.includes("--apply");
if (!file) {
  console.error("Usage: node scripts/import-review-sheet.mjs <reviewed.csv> [--apply]");
  process.exit(2);
}

export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  const s = text.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ""])));
}

// Must match src/content/reviewHash.ts
export function reviewHash(text) {
  let h = 0x811c9dc5;
  for (const ch of text.normalize("NFC")) {
    const cp = ch.codePointAt(0);
    h ^= cp & 0xff; h = Math.imul(h, 0x01000193) >>> 0;
    if (cp > 0xff) { h ^= cp >>> 8; h = Math.imul(h, 0x01000193) >>> 0; }
  }
  return h.toString(16).padStart(8, "0");
}

const STATUSES = ["draft", "native_reviewed", "banking_reviewed"];
const needsBanking = (id) => /^(pack|safety|stories)\./.test(id);

// 1. Fresh export of today's drafts (so hashes are current).
const exp = spawnSync("node", ["scripts/export-review-sheet.mjs"], { cwd: ROOT, encoding: "utf8" });
if (exp.status !== 0) { console.error("Could not export the current sheet:\n" + exp.stdout + exp.stderr); process.exit(1); }
const current = new Map(parseCsv(readFileSync(join(ROOT, "docs/REVIEW_SHEET.csv"), "utf8")).map((r) => [r.id, r]));
const ledgerPath = join(ROOT, "src/content/review-ledger.json");
const ledger = JSON.parse(readFileSync(ledgerPath, "utf8"));

const incoming = parseCsv(readFileSync(file, "utf8"));
const errors = [], skipped = [], changes = [];
for (const r of incoming) {
  const id = r.id?.trim();
  if (!id) continue;
  const now = current.get(id);
  if (!now) { errors.push(`${id}: unknown id (row removed or renamed in the app)`); continue; }
  const status = (r.status || "draft").trim();
  if (!STATUSES.includes(status)) { errors.push(`${id}: status "${status}" is not one of ${STATUSES.join(", ")}`); continue; }
  if (status === "draft") {
    if (ledger.rows[id]) changes.push({ id, kind: "revoke", from: ledger.rows[id].status });
    continue;
  }
  if (!r.reviewer?.trim()) { errors.push(`${id}: marked ${status} but no reviewer initials`); continue; }
  if ((r.source_hash || "").trim() !== now.source_hash) { skipped.push(`${id}: the draft changed since this sheet was exported`); continue; }
  const draftText = ledger.rows[id]?.text && ledger.rows[id].sourceHash === now.source_hash ? null : now.gujarati_text;
  const before = ledger.rows[id]?.text ?? draftText ?? now.gujarati_text;
  const text = r.gujarati_text.trim() ? r.gujarati_text : before;
  const entry = { status, reviewer: r.reviewer.trim().slice(0, 40), text, sourceHash: now.source_hash, comment: (r.comment || "").trim().slice(0, 500), reviewedAt: new Date().toISOString().slice(0, 10) };
  const prev = ledger.rows[id];
  if (prev && prev.status === entry.status && prev.text === entry.text && prev.reviewer === entry.reviewer && (prev.comment ?? "") === entry.comment) continue;
  changes.push({ id, kind: prev ? "update" : "approve", from: prev?.status ?? "draft", to: status, before, after: text, template: /template:/.test(now.context), banking: needsBanking(id), entry });
}

// 2. Show the diff.
console.log(`\nReview import: ${incoming.length} rows read from ${file}\n`);
for (const c of changes) {
  if (c.kind === "revoke") { console.log(`  ✗ ${c.id}: ${c.from} → draft (approval removed)`); continue; }
  console.log(`  ${c.kind === "approve" ? "+" : "~"} ${c.id}: ${c.from} → ${c.to}${c.banking && c.to !== "banking_reviewed" ? "   (safety text: still hidden in production until banking_reviewed)" : ""}`);
  if (c.before !== c.after) {
    console.log(`      - ${c.before.replace(/\n/g, " ⏎ ")}`);
    console.log(`      + ${c.after.replace(/\n/g, " ⏎ ")}`);
    if (c.template) console.log("      ! this is a template: the wording change needs a code edit; the approval is recorded but the text will not change automatically");
  }
}
for (const s of skipped) console.log(`  ? skipped ${s}`);
for (const e of errors) console.log(`  ! error ${e}`);
console.log(`\n${changes.length} change(s), ${skipped.length} skipped, ${errors.length} error(s).`);

if (errors.length) { console.log("Fix the errors above and run again. Nothing was written."); process.exit(1); }
if (!apply) { console.log("Dry run: nothing written. Add --apply to save these changes."); process.exit(0); }

// 3. Apply.
for (const c of changes) {
  if (c.kind === "revoke") delete ledger.rows[c.id];
  else ledger.rows[c.id] = c.entry;
}
writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2) + "\n");
const again = spawnSync("node", ["scripts/export-review-sheet.mjs"], { cwd: ROOT, encoding: "utf8" });
console.log(again.status === 0 ? "Saved. Ledger, review sheet and production clearance updated. Rebuild the app to apply." : "Saved the ledger, but regenerating the sheet failed:\n" + again.stdout);
