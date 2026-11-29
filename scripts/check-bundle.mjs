#!/usr/bin/env node
// After `next build`: proves the Sarvam key and Sarvam call details are NOT in
// the browser bundle (.next/static). Prints only file names, never the key.
//
//   SARVAM_API_KEY=<the key used for the build> node scripts/check-bundle.mjs

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const DIR = ".next/static";
if (!existsSync(DIR)) {
  console.error("✖ .next/static not found. Run `npm run build` first.");
  process.exit(2);
}

function envLocalKey() {
  if (!existsSync(".env.local")) return "";
  const m = readFileSync(".env.local", "utf8").match(/^\s*SARVAM_API_KEY\s*=\s*["']?([^"'\s#]+)/m);
  return m ? m[1] : "";
}
const key = (process.env.SARVAM_API_KEY || envLocalKey()).trim();

// Strings that must only ever exist on the server.
const needles = [
  ["api-subscription-key", "Sarvam auth header name"],
  ["api.sarvam.ai", "Sarvam API host"],
  ["SARVAM_API_KEY", "env variable name"],
];
if (key.length >= 8) {
  needles.push([key, "the key itself"], [key.slice(0, 10), "the start of the key"], [key.slice(-10), "the end of the key"]);
}

function walk(d) {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(DIR).filter((f) => /\.(js|css|html|json|txt|map)$/.test(f));
const hits = [];
for (const f of files) {
  const text = readFileSync(f, "utf8");
  for (const [needle, label] of needles) if (text.includes(needle)) hits.push(`${f}  (${label})`);
}
if (hits.length) {
  console.error("✖ Server-only secrets/details found in the browser bundle:");
  for (const h of hits) console.error("   " + h);
  process.exit(1);
}
console.log(`✓ Browser bundle clean: ${files.length} files in ${DIR}, key ${key ? "checked" : "not provided (checked names only)"}.`);
