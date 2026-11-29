#!/usr/bin/env node
// Freeze the machine translations from a running Samjho into src/i18n/extra/frozen.json,
// so the next deploy serves them from the code and pays Sarvam nothing for them again.
//
//   node scripts/freeze-translations.mjs https://your-site.vercel.app [hi,ta,...]
//
// Each line is stored with the English it came from; if that English changes later,
// the frozen line is ignored and the line is translated again. Only COMPLETE parts are
// frozen. Fetching a language that isn't translated yet spends Sarvam credit on the site
// (about 72,000 characters per language), so run it after you have opened each language once.
import { readFileSync, writeFileSync } from "node:fs";

const [base, only] = process.argv.slice(2);
if (!base) {
  console.error("Usage: node scripts/freeze-translations.mjs <url> [hi,ta,...]");
  process.exit(2);
}
const LANGS = (only ?? "hi,mr,bn,ta,te,kn,pa,ml,od").split(",");
const FILE = new URL("../src/i18n/extra/frozen.json", import.meta.url);
const get = async (path) => {
  const r = await fetch(new URL(path, base));
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
};

const frozen = JSON.parse(readFileSync(FILE, "utf8"));
const { parts } = await get("/api/i18n/en?part=list");
let lines = 0, skipped = 0;
for (const lang of LANGS) {
  for (const part of parts) {
    const en = (await get(`/api/i18n/en?part=${encodeURIComponent(part)}`)).leaves;
    const t = await get(`/api/i18n/${lang}?part=${encodeURIComponent(part)}`).catch((e) => ({ error: e.message }));
    if (!t.complete) { skipped++; console.log(`skip ${lang} ${part}: ${t.error ?? "not complete yet"}`); continue; }
    const out = {};
    for (const [path, text] of Object.entries(t.leaves)) if (en[path] !== undefined) out[path] = { en: en[path], t: text };
    ((frozen[lang] ??= {})[part] = out);
    lines += Object.keys(out).length;
  }
  console.log(`${lang}: done`);
}
writeFileSync(FILE, JSON.stringify(frozen) + "\n");
console.log(`\nFroze ${lines} lines (${skipped} parts skipped). Commit src/i18n/extra/frozen.json and redeploy.`);
console.log("These are still MACHINE translations: they need a native speaker's review before you call them tested.");
