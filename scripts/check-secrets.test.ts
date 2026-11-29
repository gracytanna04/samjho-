import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, cpSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SCRIPT = join(__dirname, "check-secrets.mjs");
// Built at runtime so this file itself never contains a key-shaped literal.
const FAKE = ["sk", "ab12cd34", "Q".repeat(12) + "R".repeat(12)].join("_");

function repoWith(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "samjho-secrets-"));
  execFileSync("git", ["init", "-q"], { cwd: dir });
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  execFileSync("git", ["add", "-A"], { cwd: dir });
  mkdirSync(join(dir, "scripts"), { recursive: true });
  cpSync(SCRIPT, join(dir, "scripts/check-secrets.mjs"));
  return dir;
}
const run = (dir: string, ...args: string[]) => spawnSync("node", ["scripts/check-secrets.mjs", ...args], { cwd: dir, encoding: "utf8" });

describe("check-secrets (pre-commit key scan)", () => {
  it("passes on this repository", () => {
    const r = spawnSync("node", [SCRIPT], { cwd: join(__dirname, ".."), encoding: "utf8" });
    expect(r.status).toBe(0);
  });

  it("fails on a Sarvam-shaped key in a tracked file, without printing it", () => {
    const dir = repoWith({ "src/a.ts": `const k = "${FAKE}";\n` });
    const r = run(dir);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("src/a.ts:1");
    expect(r.stdout + r.stderr).not.toContain(FAKE);
    expect(r.stdout + r.stderr).not.toContain(FAKE.slice(0, 10));
  });

  it("fails on SARVAM_API_KEY=<value> and on a tracked .env.local; staged mode too", () => {
    const dir = repoWith({ "notes.md": `SARVAM_API_KEY=${"z".repeat(20)}9\n`, ".env.local": "X=1\n" });
    expect(run(dir).status).toBe(1);
    expect(run(dir, "--staged").status).toBe(1);
  });

  it("allows the placeholder in .env.example", () => {
    const dir = repoWith({ ".env.example": "SARVAM_API_KEY=\n# SARVAM_API_KEY=your-sarvam-api-key-here\n" });
    expect(run(dir).status).toBe(0);
  });
});
