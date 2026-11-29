import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildReviewRows, computeClearance, csvEscape, toCsv, REVIEW_COLUMNS } from "./reviewSheet";
import { CONCEPTS } from "./concepts";
import { PACKS } from "./packs";
import { packTextFields } from "./packText";
import { reviewHash } from "./reviewHash";
import { isApproved, reviewedText, withReviewed, type Ledger } from "./reviewOverrides";
import { fullyNativeReviewed, guLanguageAllowed, packAllowed, gateMode, type Clearance } from "./contentGate";
import clearanceFile from "./review-clearance.json";

const rows = buildReviewRows({});

describe("review sheet export", () => {
  it("covers every lesson field and every Gujarati string file, with English beside it", () => {
    for (const c of CONCEPTS) {
      const mine = rows.filter((r) => r.id.startsWith(`pack.${c.id}.`));
      expect(mine.length).toBe(packTextFields(PACKS[c.id].gu).length);
    }
    for (const prefix of ["ui.", "companion.", "learning.", "conversation.", "talk.", "safety.", "safety.examples.", "family.", "backup.", "stories."]) {
      expect(rows.some((r) => r.id.startsWith(prefix)), prefix).toBe(true);
    }
    for (const r of rows) {
      expect(r.gujarati_text.trim().length, r.id).toBeGreaterThan(0);
      expect(r.english_source.trim().length, r.id).toBeGreaterThan(0);
      expect(r.context.length, r.id).toBeGreaterThan(0);
      expect(r.source_hash).toMatch(/^[0-9a-f]{8}$/);
    }
    expect(rows.length).toBeGreaterThan(900);
  });

  it("has the columns reviewers need, ids unique, safety rows flagged for banking review", () => {
    expect(REVIEW_COLUMNS).toEqual(["id", "english_source", "gujarati_text", "context", "reviewer", "status", "comment", "source_hash"]);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    expect(rows.find((r) => r.id === "pack.otp.simple")?.context).toMatch(/needs banking_reviewed/);
    expect(rows.find((r) => r.id.startsWith("ui."))?.context).not.toMatch(/banking/);
  });

  it("nothing is marked reviewed today (no false claims)", () => {
    expect(rows.every((r) => r.status === "draft" && r.reviewer === "")).toBe(true);
  });

  it("escapes CSV and starts with a BOM", () => {
    expect(csvEscape("a,b")).toBe('"a,b"');
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    const csv = toCsv(rows.slice(0, 2));
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1).split("\r\n")[0]).toBe(REVIEW_COLUMNS.join(","));
  });

  it.skipIf(process.env.WRITE_REVIEW_SHEET === "1")("committed review-clearance.json matches the content and ledger (re-run the export if this fails)", () => {
    expect((clearanceFile as { gu: Clearance }).gu).toEqual(computeClearance());
  });

  it.runIf(process.env.WRITE_REVIEW_SHEET === "1")("writes docs/REVIEW_SHEET.csv and review-clearance.json", () => {
    writeFileSync(path.join(process.cwd(), "docs", "REVIEW_SHEET.csv"), toCsv(buildReviewRows()), "utf8");
    const file = path.join(process.cwd(), "src", "content", "review-clearance.json");
    const prev = JSON.parse(readFileSync(file, "utf8"));
    writeFileSync(file, JSON.stringify({ note: prev.note, gu: computeClearance() }, null, 2) + "\n");
  });
});

describe("reviewed-only rule", () => {
  const draft = PACKS.otp.gu.simple;
  const approvedLesson: Ledger = Object.fromEntries(
    packTextFields(PACKS.otp.gu).map(([id, text]) => [id, { status: "banking_reviewed" as const, reviewer: "AB", text, sourceHash: reviewHash(text) }]),
  );

  it("approval needs the right level: banking review for safety content", () => {
    const native: Ledger = { "pack.otp.simple": { status: "native_reviewed", reviewer: "AB", text: draft, sourceHash: reviewHash(draft) } };
    expect(isApproved("pack.otp.simple", draft, native)).toBe(false);
    expect(isApproved("pack.otp.simple", draft, approvedLesson)).toBe(true);
    const uiText = "નમસ્તે";
    expect(isApproved("ui.hello", uiText, { "ui.hello": { status: "native_reviewed", reviewer: "AB", text: uiText, sourceHash: reviewHash(uiText) } })).toBe(true);
  });

  it("an approval is void once the draft changes", () => {
    expect(isApproved("pack.otp.simple", draft + " (edited)", approvedLesson)).toBe(false);
  });

  it("reviewer edits replace the draft where approved", () => {
    const edited: Ledger = { "ui.x": { status: "native_reviewed", reviewer: "AB", text: "સુધારેલું", sourceHash: reviewHash("જૂનું") } };
    expect(reviewedText("ui.x", "જૂનું", edited)).toBe("સુધારેલું");
    expect(withReviewed("ui", { x: "જૂનું", y: "બીજું", f: (n: number) => `${n}` }, edited)).toMatchObject({ x: "સુધારેલું", y: "બીજું" });
  });

  it("clearance: one fully approved lesson clears that lesson only", () => {
    const c = computeClearance(approvedLesson);
    expect(c.packs.otp).toBe(true);
    expect(c.packs["upi-pin"]).toBe(false);
    expect(c.uiCleared).toBe(false);
  });

  it("strict mode hides unreviewed Gujarati; preview shows drafts", () => {
    const none: Clearance = { uiCleared: false, packs: { otp: false }, reviewedRows: 0, totalRows: 10 };
    const some: Clearance = { uiCleared: true, packs: { otp: true, kyc: false }, reviewedRows: 5, totalRows: 10 };
    expect(guLanguageAllowed("strict", none)).toBe(false);
    expect(guLanguageAllowed("preview", none)).toBe(true);
    expect(guLanguageAllowed("strict", some)).toBe(true);
    expect(packAllowed("otp", "gu", "strict", some)).toBe(true);
    expect(packAllowed("kyc", "gu", "strict", some)).toBe(false);
    expect(packAllowed("kyc", "en", "strict", none)).toBe(true);
    expect(fullyNativeReviewed(some)).toBe(false);
    expect(fullyNativeReviewed({ ...some, reviewedRows: 10 })).toBe(true);
  });

  it("production defaults to strict; tests/dev to preview; env can override", () => {
    expect(gateMode({ NODE_ENV: "production" })).toBe("strict");
    expect(gateMode({ NODE_ENV: "test" })).toBe("preview");
    expect(gateMode({ NODE_ENV: "production", NEXT_PUBLIC_CONTENT_GATE: "preview" })).toBe("preview");
  });
});
