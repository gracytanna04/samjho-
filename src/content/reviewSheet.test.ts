import { writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildReviewRows, csvEscape, toCsv } from "./reviewSheet";
import { CONCEPTS } from "./concepts";
import { PACKS } from "./packs";
import { STRINGS_REVIEW_STATUS } from "./reviewStatus";

describe("review sheet", () => {
  const rows = buildReviewRows();

  it("covers every concept with Gujarati and English side by side", () => {
    for (const c of CONCEPTS) {
      const mine = rows.filter((r) => r.area === c.id);
      expect(mine.length).toBeGreaterThan(25);
      for (const field of ["simple", "analogy", "story", "voice_answer", "teachback_question"]) {
        expect(mine.find((r) => r.field === field), `${c.id}.${field}`).toBeTruthy();
      }
    }
    for (const r of rows) {
      expect(r.gujarati.trim().length, r.id).toBeGreaterThan(0);
      expect(r.english.trim().length, r.id).toBeGreaterThan(0);
    }
  });

  it("ids are unique", () => {
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });

  it("every pack and string file is still a draft (no false claims of review)", () => {
    for (const c of CONCEPTS) {
      for (const lang of ["gu", "en"] as const) {
        expect(PACKS[c.id][lang].reviewStatus).toBe("draft");
        expect(PACKS[c.id][lang].reviewed).toBe(false);
      }
    }
    expect(Object.values(STRINGS_REVIEW_STATUS).every((s) => s === "draft")).toBe(true);
  });

  it("escapes CSV correctly", () => {
    expect(csvEscape("plain")).toBe("plain");
    expect(csvEscape("a,b")).toBe('"a,b"');
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    expect(csvEscape("line1\nline2")).toBe('"line1\nline2"');
  });

  it("starts with a BOM and a header row", () => {
    const csv = toCsv(rows.slice(0, 2));
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1).split("\r\n")[0]).toBe("id,area,field,gujarati,english,status,reviewer_notes");
  });

  // Runs only with WRITE_REVIEW_SHEET=1 (node scripts/export-review-sheet.mjs) to regenerate docs/REVIEW_SHEET.csv.
  it.runIf(process.env.WRITE_REVIEW_SHEET === "1")("writes docs/REVIEW_SHEET.csv", () => {
    const file = path.join(process.cwd(), "docs", "REVIEW_SHEET.csv");
    writeFileSync(file, toCsv(rows), "utf8");
    expect(rows.length).toBeGreaterThan(300);
  });
});
