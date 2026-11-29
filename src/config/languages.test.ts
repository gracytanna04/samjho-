import { describe, expect, it } from "vitest";
import { LANGUAGE_MATRIX, userFacingFor, voicedLanguages, matrixEntry } from "./languages";
import liveStatus from "./live-status.json";

describe("language matrix", () => {
  it("Gujarati is first (the default) and English second", () => {
    expect(LANGUAGE_MATRIX[0].id).toBe("gu");
    expect(LANGUAGE_MATRIX[1].id).toBe("en");
  });

  it("has the 11 voiced and 12 listen-only languages from the plan", () => {
    expect(voicedLanguages().map((l) => l.id)).toEqual(["gu", "en", "hi", "mr", "bn", "ta", "te", "kn", "pa", "ml", "od"]);
    const listenOnly = LANGUAGE_MATRIX.filter((l) => !l.ttsCode).map((l) => l.id);
    expect(listenOnly).toEqual(["as", "ur", "ne", "kok", "ks", "sd", "sa", "sat", "mni", "brx", "mai", "doi"]);
    for (const l of LANGUAGE_MATRIX.filter((x) => !x.ttsCode)) expect(l.userFacing).toBe("hidden");
  });

  it("Malayalam and Odia use bulbul:v3; the rest bulbul:v4-flash", () => {
    for (const l of voicedLanguages()) {
      expect(l.ttsModel).toBe(l.id === "ml" || l.id === "od" ? "bulbul:v3" : "bulbul:v4-flash");
      expect(l.defaultSpeaker[l.ttsModel!]).toBeTruthy();
    }
  });

  it("every field the plan asks for is present", () => {
    for (const l of LANGUAGE_MATRIX) {
      for (const k of ["id", "nativeName", "englishName", "sttCode", "ttsCode", "ttsModel", "defaultSpeaker", "font", "contentStatus", "liveStatus", "userFacing"]) {
        expect(l).toHaveProperty(k);
      }
    }
  });

  it("visibility rule: available ONLY with a voice, content AND a passed live test", () => {
    const voiced = { ttsCode: "gu-IN", contentStatus: "draft" as const };
    expect(userFacingFor(voiced, "passed")).toBe("available");
    expect(userFacingFor(voiced, "untested")).toBe("coming_soon");
    expect(userFacingFor(voiced, "failed")).toBe("coming_soon");
    expect(userFacingFor({ ttsCode: "hi-IN", contentStatus: "none" }, "passed")).toBe("coming_soon");
    expect(userFacingFor({ ttsCode: null, contentStatus: "draft" }, "passed")).toBe("hidden");
  });

  it("no language is 'available' unless live-status.json says it passed a real run", () => {
    const results = (liveStatus as { results: Record<string, string> }).results;
    for (const l of LANGUAGE_MATRIX) {
      if (l.userFacing === "available") expect(results[l.id]).toBe("passed");
    }
    if (!(liveStatus as { ranAt: string | null }).ranAt) {
      expect(LANGUAGE_MATRIX.some((l) => l.userFacing === "available")).toBe(false);
    }
  });

  it("looks up by id", () => {
    expect(matrixEntry("od")?.sttCode).toBe("od-IN");
    expect(matrixEntry("zz")).toBeUndefined();
  });
});
