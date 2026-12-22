#!/usr/bin/env node
// Fails (exit 1) if anything that looks like a Sarvam (or other) API key is in
// files tracked by Git, or staged for commit (--staged, used by the pre-commit hook).
// Prints only the FILE and LINE NUMBER, never the matching text.
//
//   node scripts/check-secrets.mjs           # all tracked files
//   node scripts/check-secrets.mjs --staged  # only what you are about to commit

import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const staged = process.argv.includes("--staged");
const list = staged
  ? execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR"], { encoding: "utf8" })
  : execFileSync("git", ["ls-files"], { encoding: "utf8" });
const files = list.split("\n").filter(Boolean);

// Placeholder words that are fine to commit.
const SAFE_VALUE = /(your|example|placeholder|dummy|fake|test|xxx|changeme|<|\$\{|process\.env)/i;

export const PATTERNS = [
  // SARVAM_API_KEY=... / SARVAM_API_KEY: "..." with a real-looking value
  { name: "SARVAM_API_KEY assignment", re: /SARVAM_API_KEY\s*[=:]\s*["']?([A-Za-z0-9_\-]{16,})/g },
  // The header Sarvam uses, with a literal value next to it
  { name: "api-subscription-key literal", re: /api-subscription-key["']?\s*[:=,]\s*["']([A-Za-z0-9_\-]{16,})["']/gi },
  // Sarvam-style key shape: sk_<8>_<20+>
  { name: "sk_ key shape", re: /\b(sk_[A-Za-z0-9]{6,12}_[A-Za-z0-9]{20,})\b/g },
  // Other common providers, while we are at it
  { name: "Groq key shape", re: /\b(gsk_[A-Za-z0-9]{20,})\b/g },
  { name: "GROQ_API_KEY assignment", re: /GROQ_API_KEY\s*[=:]\s*["']?([A-Za-z0-9_\-]{16,})/g },
  { name: "Anthropic key shape", re: /\b(sk-ant-[A-Za-z0-9_\-]{20,})\b/g },
  { name: "ANTHROPIC_API_KEY assignment", re: /ANTHROPIC_API_KEY\s*[=:]\s*["']?([A-Za-z0-9_\-]{16,})/g },
];

const SKIP = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|mp3|wav|ogg|webm|zip|pdf)$/i;
const findings = [];
for (const file of files) {
  if (SKIP.test(file) || !existsSync(file)) continue;
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    for (const { name, re } of PATTERNS) {
      re.lastIndex = 0;
      for (const m of line.matchAll(re)) {
        if (SAFE_VALUE.test(m[1])) continue;
        findings.push(`${file}:${i + 1}  (${name})`);
      }
    }
  });
  if (/^\.env(\..*)?$/.test(file.split("/").pop()) && file !== ".env.example" && !file.endsWith("/.env.example")) {
    findings.push(`${file}  (an .env file is tracked; only .env.example may be committed)`);
  }
}

if (findings.length) {
  console.error("✖ Possible secret found. Remove it before committing (the value is not shown):");
  for (const f of findings) console.error("   " + f);
  console.error("Keys belong in .env.local (ignored by Git) or in Vercel's Environment Variables.");
  process.exit(1);
}
console.log(`✓ No API keys found in ${files.length} ${staged ? "staged" : "tracked"} files.`);
