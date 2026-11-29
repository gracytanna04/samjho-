import { describe, expect, it } from "vitest";

// Node has no localStorage: a tiny in-memory one (remote.ts keeps complete translations there).
const mem = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
};
import { applyLeaves, flattenLeaves, keepsPlaceholders } from "./leaves";
import { CORE_PARTS, englishLeaves, isPart } from "./sources";
import { fetchCoreBundle, fetchPart } from "./remote";
import { registerBundle, bundleFor, isExtraLang } from "./registry";
import { getUiStrings } from "../ui";
import { getCompanionStrings } from "../companion";
import { SAFETY_STRINGS } from "../safety";
import { getPack, PACKS } from "@/content/packs";
import { CONCEPTS } from "@/content/concepts";
import { evaluateAnswer } from "@/engine/evaluate";
import { toEngineText } from "@/lib/engineText";

/** A pretend translator: puts a Tamil letter in front of every line, keeps {1} placeholders. */
const fakeFetch = (opts: { failPart?: string; dropPlaceholders?: boolean } = {}) =>
  (async (url: string | URL | Request) => {
    const u = new URL(String(url), "http://x");
    const part = u.searchParams.get("part")!;
    if (part === opts.failPart) return new Response("{}", { status: 503 });
    const leaves = Object.fromEntries(
      Object.entries(englishLeaves(part)).map(([k, v]) => [k, `த ${opts.dropPlaceholders ? v.replace(/\{\d\}/g, "") : v}`]),
    );
    return Response.json({ leaves, complete: true });
  }) as typeof fetch;

describe("leaves", () => {
  it("round-trips a strings object, rebuilding functions from templates", () => {
    const en = { a: "Hello", list: ["x", "y"], n: { f: (n: number) => `Step ${n} of 3` } };
    const leaves = flattenLeaves(en);
    expect(leaves).toEqual({ a: "Hello", "list.0": "x", "list.1": "y", "n.f": "Step {1} of 3" });
    const tr = applyLeaves(en, { a: "வணக்கம்", "n.f": "படி {1} / 3" });
    expect(tr.a).toBe("வணக்கம்");
    expect(tr.list).toEqual(["x", "y"]); // untranslated lines stay English
    expect(tr.n.f(2)).toBe("படி 2 / 3");
  });

  it("a translation that loses a placeholder is not used", () => {
    expect(keepsPlaceholders("Step {1} of {2}", "படி {1}")).toBe(false);
    const en = { f: (n: number) => `Step ${n}` };
    expect(applyLeaves(en, { f: "படி" }).f(4)).toBe("Step 4");
  });

  it("only known parts can be requested", () => {
    expect(isPart("str:ui")).toBe(true);
    expect(isPart("pack:otp")).toBe(true);
    expect(isPart("pack:../../etc")).toBe(false);
    expect(isPart("str:nope")).toBe(false);
    expect(CORE_PARTS.length).toBeGreaterThan(10);
  });
});

describe("machine-translated language bundle", () => {
  it("builds every screen's text in the new language, same shape as English", async () => {
    const b = await fetchCoreBundle("ta", fakeFetch());
    registerBundle("ta", b);
    expect(getUiStrings("ta").talkCta.startsWith("த ")).toBe(true);
    expect(getCompanionStrings("ta").daysThisMonth(3)).toContain("3");
    expect(SAFETY_STRINGS.ta.golden.every((g) => g.startsWith("த "))).toBe(true);
    expect(CONCEPTS.find((c) => c.id === "otp")!.text.ta.title).toBe("த OTP");
    expect(Object.keys(getUiStrings("ta")).sort()).toEqual(Object.keys(getUiStrings("en")).sort());
  });

  it("refuses to switch when the main app text can't be fetched (no key, offline)", async () => {
    localStorage.clear();
    await expect(fetchCoreBundle("kn", fakeFetch({ failPart: "str:ui" }))).rejects.toThrow();
  });

  it("other parts that fail fall back to English, never Gujarati", async () => {
    localStorage.clear();
    const b = await fetchCoreBundle("te", fakeFetch({ failPart: "str:safety" }));
    registerBundle("te", b);
    expect(SAFETY_STRINGS.te.title).toBe(SAFETY_STRINGS.en.title);
    expect(getUiStrings("te").back.startsWith("த ")).toBe(true);
  });

  it("a lesson arrives translated but keeps English keywords, so English answers still grade", async () => {
    const b = bundleFor("ta")!;
    await fetchPart("ta", "pack:otp", b, fakeFetch());
    const p = getPack("otp", "ta");
    expect(p.simple.startsWith("த ")).toBe(true);
    expect(p.teachBack.rubric.map((r) => r.keywords)).toEqual(PACKS.otp.en.teachBack.rubric.map((r) => r.keywords));
    for (const a of PACKS.otp.en.teachBack.examples.good) expect(evaluateAnswer(a, p.teachBack.rubric, p.teachBack.misconceptions).verdict).toBe("understood");
  });

  it("before a lesson arrives, the English lesson is used (never Gujarati)", () => {
    expect(getPack("cvv", "ta").simple).toBe(PACKS.cvv.en.simple);
  });
});

describe("what the person says is translated to English for the rules", () => {
  it("hides secrets before sending, and uses the English reply", async () => {
    let sent = "";
    const f = (async (_u: unknown, init?: RequestInit) => {
      sent = JSON.parse(String(init!.body)).text;
      return Response.json({ text: "someone asked for my OTP" });
    }) as typeof fetch;
    expect(isExtraLang("ta")).toBe(true);
    const out = await toEngineText("என் OTP 482913 கேட்டார்கள்", "ta", f);
    expect(out).toBe("someone asked for my OTP");
    expect(sent).not.toContain("482913");
  });

  it("Gujarati and English go straight through; a failed translation keeps the (redacted) original", async () => {
    expect(await toEngineText("OTP એટલે શું", "gu")).toBe("OTP એટલે શું");
    const down = (async () => new Response("", { status: 503 })) as typeof fetch;
    expect(await toEngineText("என் OTP", "ta", down)).toBe("என் OTP");
  });
});
