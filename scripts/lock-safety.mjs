#!/usr/bin/env node
// Locks the safety lines a person checked, so the app may show them in that language.
//
//   node scripts/lock-safety.mjs <lang> --checked-by "Name"
//
// Reads docs/safety-lock/<lang>.md (made by scripts/freeze-translations.mjs). Every row whose
// first column is ticked ([x]) is locked with the text in its Translation column, so the checker
// can correct a line right there. Unticked rows stay unlocked (the app keeps showing English +
// checked Hindi for them). Writes src/i18n/extra/locked.json; prints what changed.
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const i = args.indexOf("--checked-by");
const checkedBy = i >= 0 ? args[i + 1] : "";
const lang = args[0];
if (!lang || !checkedBy?.trim()) {
  console.error('Usage: node scripts/lock-safety.mjs <lang> --checked-by "Name"');
  process.exit(2);
}
const root = new URL("..", import.meta.url);
const sheet = readFileSync(new URL(`docs/safety-lock/${lang}.md`, root), "utf8");
const lockedFile = new URL("src/i18n/extra/locked.json", root);
const locked = JSON.parse(readFileSync(lockedFile, "utf8"));
// The English hash comes from the candidates file (exact English), not from the sheet cell.
const candidates = JSON.parse(readFileSync(new URL("src/i18n/extra/safety-candidates.json", root), "utf8"));
const date = new Date().toISOString().slice(0, 10);

let added = 0, skipped = 0;
for (const line of sheet.split("\n")) {
  const m = line.match(/^\|\s*\[( |x|X)\]\s*\|\s*([^|#]+)#([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/);
  if (!m) continue;
  const [, tick, part, path, , t] = m;
  const h = candidates[lang]?.[part.trim()]?.[path]?.h;
  if (tick === " " || !t || !h) { skipped++; continue; }
  ((locked[lang] ??= {})[part.trim()] ??= {})[path] = { h, t, checkedBy: checkedBy.trim(), date };
  added++;
  console.log(`locked ${part.trim()}#${path}: ${t.slice(0, 60)}`);
}
writeFileSync(lockedFile, JSON.stringify(locked, null, 1) + "\n");
console.log(`\n${added} line(s) locked for ${lang} by ${checkedBy.trim()}; ${skipped} left unlocked.`);
console.log("Commit src/i18n/extra/locked.json and redeploy (ask first). The app then shows these lines in this language.");
