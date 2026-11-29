// Checks every text/background colour pair the design uses, straight from the
// token file (globals.css). If someone changes a token and breaks contrast,
// this test fails. Text needs >= 4.5:1 (WCAG AA); large graphics >= 3:1.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "globals.css"), "utf8");
const root = css.slice(css.indexOf(":root {"), css.indexOf("\n}", css.indexOf(":root {")));

const raw = new Map<string, string>();
for (const m of root.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) raw.set(m[1], m[2].trim());

function resolve(token: string, depth = 0): string {
  const v = raw.get(token);
  if (!v) throw new Error(`token ${token} not found in globals.css`);
  const ref = v.match(/^var\((--[a-z0-9-]+)\)$/);
  if (ref && depth < 5) return resolve(ref[1], depth + 1);
  if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`token ${token} is not a hex colour: ${v}`);
  return v;
}

function luminance(hex: string): number {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// [foreground, background, minimum, where it is used]
const TEXT_PAIRS: [string, string, number, string][] = [
  ["--ink-warm", "--surface-home", 7, "body text on cream (brief: >= 7:1)"],
  ["--ink-warm", "--surface-card", 7, "body text on cards"],
  ["--ink-warm", "--sandal", 4.5, "Today card text"],
  ["--ink-warm", "--marigold", 4.5, "mic label / icon on marigold"],
  ["--muted", "--surface-home", 4.5, "secondary text on cream"],
  ["--muted", "--surface-card", 4.5, "secondary text on cards"],
  ["--muted", "--sandal", 4.5, "secondary text on Today card"],
  ["--teal-text", "--surface-home", 4.5, "teal links on cream"],
  ["--teal-text", "--sandal", 4.5, "teal links on Today card"],
  ["--tulsi-text", "--surface-home", 4.5, "success text on cream"],
  ["--tulsi-text", "--sandal", 4.5, "plant caption on Today card"],
  ["--white", "--teal", 4.5, "primary button"],
  ["--white", "--navy", 4.5, "safety / dock text"],
  ["--marigold", "--navy", 4.5, "mic accent on the navy dock"],
  ["--white", "--danger", 4.5, "RUKO button"],
  ["--danger-text", "--surface-card", 4.5, "danger text"],
  ["--warning-text", "--warning-soft", 4.5, "warning text"],
  ["--success", "--teal-soft", 4.5, "success pill"],
];

const GRAPHIC_PAIRS: [string, string, number, string][] = [
  ["--tulsi", "--surface-home", 3, "plant / progress fills"],
  ["--marigold-deep", "--surface-home", 2, "decorative only"],
];

describe("design tokens: colour contrast", () => {
  it.each(TEXT_PAIRS)("%s on %s ≥ %s:1 (%s)", (fg, bg, min) => {
    expect(contrast(resolve(fg), resolve(bg))).toBeGreaterThanOrEqual(min);
  });

  it.each(GRAPHIC_PAIRS)("%s on %s ≥ %s:1 (%s)", (fg, bg, min) => {
    expect(contrast(resolve(fg), resolve(bg))).toBeGreaterThanOrEqual(min);
  });

  it("uses the exact warm palette from the brief", () => {
    expect(resolve("--surface-home").toLowerCase()).toBe("#fbf7f0");
    expect(resolve("--sandal").toLowerCase()).toBe("#f3e7d3");
    expect(resolve("--marigold").toLowerCase()).toBe("#e8a33d");
    expect(resolve("--tulsi").toLowerCase()).toBe("#3e8e6a");
    expect(resolve("--terracotta").toLowerCase()).toBe("#b5654a");
    expect(resolve("--ink-warm").toLowerCase()).toBe("#2b2118");
    expect(resolve("--navy").toLowerCase()).toBe("#10243a");
    expect(resolve("--danger").toLowerCase()).toBe("#c94b4b");
  });

  it("terracotta is never used as a text colour", () => {
    expect(css).not.toMatch(/(?<!-)color:\s*var\(--terracotta\)/);
  });
});
