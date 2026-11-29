import { describe, expect, it } from "vitest";
import { buildBackup, parseBackup, backupFileName } from "./backup";
import { DEFAULT_SETTINGS } from "./settings";
import { WORDS, decryptBackup, encryptBackup, newPhrase, normalisePhrase } from "./phraseBackup";
import { buildSummaryLink, readSummaryHash, LINK_DAYS } from "./familyLink";
import { emptyProgress, recordTeachBack } from "./progress";

const now = new Date("2026-11-29T10:00:00Z");

describe("progress backup", () => {
  it("round-trips settings and progress", () => {
    const p = recordTeachBack(emptyProgress(), "otp", { verdict: "understood", missingPointIds: [], misconceptionIds: [] }, now);
    const raw = buildBackup({ ...DEFAULT_SETTINGS, language: "en" }, p, now);
    const back = parseBackup(raw)!;
    expect(back.settings.language).toBe("en");
    expect(back.progress.concepts.otp?.status).toBe("learned");
    expect(back.learned).toBe(1);
    expect(backupFileName(now)).toBe("samjho-progress-2026-11-29.json");
  });
  it("rejects other files, bad JSON and huge files", () => {
    expect(parseBackup("{}")).toBeNull();
    expect(parseBackup("not json")).toBeNull();
    expect(parseBackup(JSON.stringify({ kind: "samjho-progress-backup", version: 2 }))).toBeNull();
    expect(parseBackup("x".repeat(300_000))).toBeNull();
  });
  it("drops unknown concepts and invalid languages", () => {
    const raw = JSON.stringify({ kind: "samjho-progress-backup", version: 1, settings: { language: "xx" }, progress: { version: 2, concepts: { bitcoin: {} } } });
    const back = parseBackup(raw)!;
    expect(Object.keys(back.progress.concepts)).toHaveLength(0);
    expect(back.settings.language).toBe("gu");
  });
});

describe("family summary link", () => {
  it("round-trips Gujarati text inside the # part", () => {
    const link = buildSummaryLink("https://samjho.example", "સમજો સારાંશ\n- OTP", "gu", now);
    expect(link).toMatch(/^https:\/\/samjho\.example\/family\/summary#d=/);
    const view = readSummaryHash(new URL(link).hash, now);
    expect(view).toMatchObject({ ok: true, text: "સમજો સારાંશ\n- OTP", lang: "gu" });
  });
  it("expires after the set number of days", () => {
    const link = buildSummaryLink("https://x.example", "hi", "en", now);
    const later = new Date(now.getTime() + (LINK_DAYS * 86_400_000 + 1000));
    expect(readSummaryHash(new URL(link).hash, later)).toEqual({ ok: false, reason: "expired" });
  });
  it("handles missing and tampered links", () => {
    expect(readSummaryHash("", now)).toEqual({ ok: false, reason: "missing" });
    expect(readSummaryHash("#d=@@@", now).ok).toBe(false);
    expect(readSummaryHash("#d=e30", now)).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("6-word recovery phrase backup", () => {
  it("uses 256 distinct words and makes 6-word phrases", () => {
    expect(new Set(WORDS).size).toBe(256);
    expect(newPhrase()).toHaveLength(6);
  });
  it("normalises phrases and rejects wrong ones", () => {
    expect(normalisePhrase(" Apple, BANANA basket bell bicycle bird ")).toBe("apple banana basket bell bicycle bird");
    expect(normalisePhrase("apple banana")).toBeNull();
    expect(normalisePhrase("apple banana basket bell bicycle notaword")).toBeNull();
  });
  it("round-trips with the right phrase, fails with the wrong one, and never includes the family number", async () => {
    const p = recordTeachBack(emptyProgress(), "otp", { verdict: "understood", missingPointIds: [], misconceptionIds: [] }, now);
    const phrase = "apple banana basket bell bicycle bird";
    const text = await encryptBackup({ ...DEFAULT_SETTINGS, language: "en", familyPhone: "9876543210", familyName: "Son" }, p, now, phrase);
    expect(text.startsWith("SAMJHO1:")).toBe(true);
    expect(text).not.toContain("9876543210");
    const ok = await decryptBackup(`Here is my backup: ${text}`, "Apple Banana Basket Bell Bicycle Bird");
    expect(ok && typeof ok === "object" && ok.learned).toBe(1);
    expect(ok && typeof ok === "object" && ok.settings.familyPhone).toBeUndefined();
    expect(await decryptBackup(text, "apple banana basket bell bicycle bread")).toBe("bad_phrase");
    expect(await decryptBackup("hello", phrase)).toBe("bad_text");
  });
});
