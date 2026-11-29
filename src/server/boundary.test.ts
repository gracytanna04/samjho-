// Server-only boundary: browser code must never import server modules (which
// read the Sarvam key). `import "server-only"` makes the Next build fail too;
// this test catches it earlier, and the ESLint rule catches it in the editor.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [p] : [];
  });
}

const files = walk(ROOT);

describe("server-only boundary", () => {
  it("every file under src/server imports 'server-only'", () => {
    const missing = files.filter((f) => f.includes("/src/server/") && !readFileSync(f, "utf8").includes('import "server-only"'));
    expect(missing).toEqual([]);
  });

  it("no client component (or anything outside app/api and server) imports @/server/*", () => {
    const offenders = files.filter((f) => {
      if (f.includes("/src/server/") || f.includes("/src/app/api/")) return false;
      const src = readFileSync(f, "utf8");
      return /from\s+["']@\/server\//.test(src) || /from\s+["'](\.\.\/)+server\//.test(src);
    });
    expect(offenders).toEqual([]);
  });

  it("no NEXT_PUBLIC_ variable carries a key", () => {
    const offenders = files.filter((f) => /NEXT_PUBLIC_[A-Z_]*(KEY|SECRET|TOKEN)/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("only src/server/config.ts reads SARVAM_API_KEY (plus the health check's presence test)", () => {
    const readers = files.filter((f) => /process\.env\.SARVAM_API_KEY/.test(readFileSync(f, "utf8"))).map((f) => f.slice(ROOT.length + 1));
    expect(readers.sort()).toEqual(["server/speech/health.ts"]);
  });
});
