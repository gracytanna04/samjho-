import { describe, expect, it } from "vitest";
import {
  ConsentRequiredError,
  DEFAULT_FAMILY_SETTINGS,
  FAMILY_KEY,
  deleteAllFamilyData,
  deleteRecording,
  getRecording,
  parseFamilySettings,
  saveFamilySettings,
  loadFamilySettings,
  saveRecording,
  type FamilyBackend,
  type FamilyRecording,
} from "./familyStore";

function memoryBackend(): FamilyBackend & { data: Map<string, FamilyRecording> } {
  const data = new Map<string, FamilyRecording>();
  return {
    data,
    get: async (id) => data.get(id),
    put: async (r) => void data.set(r.id, r),
    delete: async (id) => void data.delete(id),
  };
}

const blob = new Blob([new Uint8Array(500)], { type: "audio/webm" });
const now = new Date("2026-11-29T10:00:00Z");

describe("family recording store", () => {
  it("refuses to save without consent", async () => {
    const b = memoryBackend();
    await expect(saveRecording(b, { blob, recordedBy: "Beta", consentGiven: false, durationMs: 1000 })).rejects.toBeInstanceOf(
      ConsentRequiredError,
    );
    expect(b.data.size).toBe(0);
  });

  it("saves, reads, replaces and deletes one recording", async () => {
    const b = memoryBackend();
    const saved = await saveRecording(b, { blob, recordedBy: "  Daughter Priya  ", consentGiven: true, durationMs: 4200.4 }, now);
    expect(saved).toMatchObject({ recordedBy: "Daughter Priya", consentGiven: true, consentAt: now.toISOString(), durationMs: 4200 });
    expect((await getRecording(b))?.recordedBy).toBe("Daughter Priya");

    await saveRecording(b, { blob, recordedBy: "Son", consentGiven: true, durationMs: 1000 }, now);
    expect(b.data.size).toBe(1);
    expect((await getRecording(b))?.recordedBy).toBe("Son");

    await deleteRecording(b);
    expect(await getRecording(b)).toBeUndefined();
  });

  it("limits the name to 60 characters and requires one", async () => {
    const b = memoryBackend();
    const saved = await saveRecording(b, { blob, recordedBy: "x".repeat(100), consentGiven: true, durationMs: 1 });
    expect(saved.recordedBy).toHaveLength(60);
    await expect(saveRecording(b, { blob, recordedBy: "  ", consentGiven: true, durationMs: 1 })).rejects.toThrow();
  });

  it("rejects an empty recording", async () => {
    await expect(
      saveRecording(memoryBackend(), { blob: new Blob([]), recordedBy: "A", consentGiven: true, durationMs: 1 }),
    ).rejects.toThrow("empty_recording");
  });

  it("deleteAllFamilyData clears the recording and settings", async () => {
    const b = memoryBackend();
    await saveRecording(b, { blob, recordedBy: "A", consentGiven: true, durationMs: 1 });
    const removed: string[] = [];
    await deleteAllFamilyData(b, { removeItem: (k) => void removed.push(k) });
    expect(b.data.size).toBe(0);
    expect(removed).toEqual([FAMILY_KEY]);
  });
});

describe("family settings", () => {
  it("defaults to sharing off and keeping the recording", () => {
    expect(parseFamilySettings(null)).toEqual(DEFAULT_FAMILY_SETTINGS);
    expect(DEFAULT_FAMILY_SETTINGS.reportSharingEnabled).toBe(false);
  });

  it("only enables sharing when explicitly true", () => {
    expect(parseFamilySettings(JSON.stringify({ reportSharingEnabled: "yes" })).reportSharingEnabled).toBe(false);
    expect(parseFamilySettings("{bad").reportSharingEnabled).toBe(false);
  });

  it("round-trips through storage", () => {
    const data = new Map<string, string>();
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
    saveFamilySettings(storage, { reportSharingEnabled: true, enabledAt: now.toISOString(), retainRecording: false });
    expect(loadFamilySettings(storage)).toEqual({ reportSharingEnabled: true, enabledAt: now.toISOString(), retainRecording: false });
  });
});
