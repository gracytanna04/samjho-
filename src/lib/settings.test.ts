import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  loadSettings,
  parseSettings,
  saveSettings,
  type KeyValueStorage,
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
    expect(parseSettings(null)).toEqual({ language: "gu", mode: "demo" });
  });

  it("remembers the chosen language after saving and loading again", () => {
    const storage = memoryStorage();
    saveSettings(storage, { language: "en", mode: "demo" });
    expect(loadSettings(storage).language).toBe("en");
  });

  it("falls back to defaults when saved data is corrupted", () => {
    expect(parseSettings("{not json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("42")).toEqual(DEFAULT_SETTINGS);
  });

  it("ignores languages that are not available yet", () => {
    expect(parseSettings(JSON.stringify({ language: "hi" })).language).toBe("gu");
  });

  it("never switches to live mode from stored data", () => {
    expect(parseSettings(JSON.stringify({ language: "gu", mode: "live" })).mode).toBe("demo");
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
