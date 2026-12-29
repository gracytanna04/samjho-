// The Passbook tokens live in case.module.css. Every text pair must pass WCAG AA (4.5:1).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrast } from "@/app/contrast.test";

const css = readFileSync(join(__dirname, "case.module.css"), "utf8");
const tok = new Map([...css.matchAll(/(--pb-[a-z]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const v = (t: string) => (t.startsWith("#") ? t : tok.get(t)!);

const PAIRS: [string, string, string][] = [
  ["--pb-navy", "--pb-paper", "body text"],
  ["--pb-navy", "--pb-card", "text on cards"],
  ["--pb-ink", "--pb-paper", "links and ghost buttons"],
  ["--pb-ink", "--pb-card", "links on cards"],
  ["#ffffff", "--pb-ink", "main button"],
  ["--pb-stamp", "--pb-paper", "STOP stamp, warnings"],
  ["--pb-stamp", "--pb-card", "never-write note"],
  ["--pb-green", "--pb-paper", "SAFE-LOOKING stamp"],
  ["--pb-amber", "--pb-paper", "CAUTION stamp"],
  ["--pb-muted", "--pb-paper", "small text"],
  ["--pb-muted", "--pb-card", "small text on cards"],
];

describe("Passbook contrast", () => {
  for (const [fg, bg, where] of PAIRS)
    it(`${fg} on ${bg} (${where})`, () => expect(contrast(v(fg), v(bg))).toBeGreaterThanOrEqual(4.5));
});
