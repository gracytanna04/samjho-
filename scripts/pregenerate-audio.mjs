#!/usr/bin/env node
// Pre-generates audio for Samjho's fixed lesson lines, so lessons start
// speaking instantly and work offline once installed.
//
// Usage (needs SARVAM_API_KEY in .env.local and the app running):
//   npm run dev
//   node scripts/pregenerate-audio.mjs            (Gujarati + English)
//   node scripts/pregenerate-audio.mjs gu         (one language)
//   BASE_URL=http://localhost:3001 node scripts/pregenerate-audio.mjs
//
// Writes public/audio/<lang>/<key>.mp3 and public/audio/manifest.json.
// Existing files are kept, so re-running only generates what changed.
// Cost note: roughly 40,000–60,000 characters per language per full run.

import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const langs = process.argv.slice(2).length ? process.argv.slice(2) : ["gu", "en"];
const outDir = path.join(process.cwd(), "public", "audio");
const manifestPath = path.join(outDir, "manifest.json");

const exists = (p) => access(p).then(() => true, () => false);
const manifest = (await exists(manifestPath))
  ? JSON.parse(await readFile(manifestPath, "utf8"))
  : { voices: {}, files: {} };

for (const lang of langs) {
  const res = await fetch(`${BASE}/api/speech/fixed-lines?lang=${lang}`);
  if (!res.ok) {
    console.error(`[${lang}] could not list lines (${res.status}). Is the app running with SARVAM_API_KEY set?`);
    process.exitCode = 1;
    continue;
  }
  const { voice, chunks } = await res.json();
  if (manifest.voices[lang] && manifest.voices[lang] !== voice) {
    console.log(`[${lang}] voice changed (${manifest.voices[lang]} → ${voice}); old files will be ignored.`);
  }
  manifest.voices[lang] = voice;
  await mkdir(path.join(outDir, lang), { recursive: true });
  let made = 0, kept = 0, failed = 0;
  for (const { key, text } of chunks) {
    const rel = `${lang}/${key}.mp3`;
    const file = path.join(outDir, rel);
    if (await exists(file)) { manifest.files[key] = rel; kept++; continue; }
    const r = await fetch(`${BASE}/api/speech/synthesize`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, language: lang }),
    });
    if (!r.ok) { failed++; console.error(`[${lang}] failed (${r.status}): ${text.slice(0, 50)}…`); continue; }
    await writeFile(file, Buffer.from(await r.arrayBuffer()));
    manifest.files[key] = rel;
    made++;
    process.stdout.write(`\r[${lang}] ${made + kept}/${chunks.length}`);
  }
  console.log(`\n[${lang}] generated ${made}, kept ${kept}, failed ${failed}`);
}

await mkdir(outDir, { recursive: true });
await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`Wrote ${manifestPath}`);
