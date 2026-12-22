import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  deleteAllData,
  SETTINGS_KEY,
  loadSettings,
  parseSettings,
  saveSettings,
  type KeyValueStorage,
  SPEECH_RATE_VALUE,
  cleanPhone,
  cleanBankPhone,
} from "./settings";

/** A fake localStorage that lives in memory, just for tests. */
function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

describe("settings", () => {
  it("starts in Gujarati demo mode when nothing is saved", () => {
    expect(parseSettings(null)).toEqual({ language: "gu", speechRate: "normal", textSize: "large", bright: false, sounds: true });
  });

  it("remembers the chosen language after saving and loading again", () => {
    const storage = memoryStorage();
    saveSettings(storage, { ...DEFAULT_SETTINGS, language: "en" });
    expect(loadSettings(storage).language).toBe("en");
  });

  it("falls back to defaults when saved data is corrupted", () => {
    expect(parseSettings("{not json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("42")).toEqual(DEFAULT_SETTINGS);
  });

  it("ignores languages that don't exist", () => {
    expect(parseSettings(JSON.stringify({ language: "xx" })).language).toBe("gu");
    expect(parseSettings(JSON.stringify({ language: "hi" })).language).toBe("hi");
  });

  it("ignores unknown stored fields such as an old 'mode' value", () => {
    expect(parseSettings(JSON.stringify({ language: "gu", mode: "live" }))).toEqual({ ...DEFAULT_SETTINGS, language: "gu" });
  });

  it("deleteAllData removes every Samjho key", () => {
    const removed: string[] = [];
    deleteAllData({ removeItem: (k) => void removed.push(k) });
    expect(removed).toEqual(["samjho.settings.v1", "samjho.progress.v1", "samjho.progress.v2", "samjho.family.v1", "samjho.testclock.v1", "samjho.companion.v1", "samjho.metrics.v1", "samjho.study.v1", "samjho.feedback.v1", "samjho.people.v1"]);
  });

  it("keeps working when storage throws", () => {
    const broken: KeyValueStorage = {
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
    };
    expect(loadSettings(broken)).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(broken, DEFAULT_SETTINGS)).not.toThrow();
  });

  it("uses a versioned storage key", () => {
    expect(SETTINGS_KEY).toBe("samjho.settings.v1");
  });
});

describe("elder comfort settings", () => {
  it("defaults to a brisk normal speed; slow stays available (no age question)", () => {
    expect(DEFAULT_SETTINGS.speechRate).toBe("normal");
    expect(SPEECH_RATE_VALUE.slow).toBeLessThan(1);
    expect(SPEECH_RATE_VALUE.normal).toBeGreaterThan(1);
  });
  it("keeps valid speed, text size and bright mode; rejects junk", () => {
    const s = parseSettings(JSON.stringify({ language: "en", speechRate: "normal", textSize: "huge", bright: true, sounds: false }));
    expect(s).toMatchObject({ speechRate: "normal", textSize: "huge", bright: true, sounds: false });
    const j = parseSettings(JSON.stringify({ speechRate: "warp", textSize: 99, bright: "yes" }));
    expect(j).toMatchObject({ speechRate: "normal", textSize: "large", bright: false, sounds: true });
  });
  it("accepts only real Indian mobile numbers for Call family", () => {
    expect(cleanPhone("98765 43210")).toBe("9876543210");
    expect(cleanPhone("+91 98765-43210")).toBe("9876543210");
    expect(cleanPhone("12345")).toBeNull();
    expect(cleanPhone("1234567890")).toBeNull();
    expect(parseSettings(JSON.stringify({ familyPhone: "abc" })).familyPhone).toBeUndefined();
    expect(parseSettings(JSON.stringify({ familyPhone: "9876543210", familyName: "Beta 123" })).familyName).toBe("Beta");
  });
  it("accepts a bank helpline (toll-free, landline or mobile) for Call my bank (P1.7)", () => {
    expect(cleanBankPhone("1800 1234 567")).toBe("18001234567");
    expect(cleanBankPhone("1860-500-1234")).toBe("18605001234");
    expect(cleanBankPhone("022 2345 6789")).toBe("02223456789");
    expect(cleanBankPhone("+91 98765 43210")).toBe("9876543210");
    expect(cleanBankPhone("1930")).toBeNull(); // too short to be a bank number
    expect(cleanBankPhone("call me")).toBeNull();
    expect(cleanBankPhone("1800 123 456 789 012")).toBeNull();
    expect(parseSettings(JSON.stringify({ bankPhone: "1800 1234 567" })).bankPhone).toBe("18001234567");
    expect(parseSettings(JSON.stringify({ bankPhone: "abc" })).bankPhone).toBeUndefined();
  });
});

describe("family alert setting", () => {
  it("is shown by default and can be turned off", () => {
    expect(parseSettings(null).familyAlertOff).toBeUndefined();
    expect(parseSettings(JSON.stringify({ familyAlertOff: true })).familyAlertOff).toBe(true);
    expect(parseSettings(JSON.stringify({ familyAlertOff: "yes" })).familyAlertOff).toBeUndefined();
  });
});
