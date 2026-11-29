// The translation route. Sarvam is replaced by a fake fetch: this proves the rules, not quality.
//  - visitors NEVER cause a Sarvam call; they get frozen lines, locked safety lines, or English
//  - safety lines are never machine-translated for display; unlocked → English (+ locked Hindi)
//  - the admin run translates, keeps glossary terms, back-translates lessons/safety and reports QA
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { hashText } from "@/i18n/extra/leaves";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => {} }));

const TOKEN = "admin-token-for-tests-only";
const calls: { input: string; to: string }[] = [];
let flaw: "none" | "lossy" = "none";
const realFetch = globalThis.fetch;
beforeAll(() => {
  vi.stubEnv("SARVAM_API_KEY", "test-key-not-real");
  vi.stubEnv("SARVAM_API_BASE", "http://fake-sarvam.test");
  vi.stubEnv("SAMJHO_ADMIN_TOKEN", TOKEN);
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    calls.push({ input: body.input, to: body.target_language_code });
    let out = body.target_language_code === "en-IN" ? String(body.input).replace(/^த /, "") : `த ${body.input}`;
    if (flaw === "lossy" && body.target_language_code !== "en-IN") out = out.replace(/\b(never|Never|don't|Don't) /g, "");
    return new Response(JSON.stringify({ translated_text: out }), { status: 200 });
  }) as typeof fetch;
});
afterAll(() => {
  globalThis.fetch = realFetch;
  vi.unstubAllEnvs();
});
beforeEach(() => {
  calls.length = 0;
  flaw = "none";
});

async function setup() {
  const store = await import("@/server/translate/store");
  store.setStoreForTests(
    { ta: { "str:elder": { close: { h: hashText("Close"), t: "மூடு" }, familyWord: { h: hashText("STALE ENGLISH"), t: "பழைய" } } } },
    { hi: { "str:safety": { levelHigh: { h: hashText("High risk: stop now"), t: "बहुत खतरा: अभी रुकें", checkedBy: "test", date: "2026-11-30" } } } },
  );
}
async function call(lang: string, part: string, headers?: Record<string, string>) {
  await setup();
  const { GET } = await import("./[lang]/route");
  const res = await GET(new Request(`http://x/api/i18n/${lang}?part=${encodeURIComponent(part)}`, { headers }), { params: Promise.resolve({ lang }) });
  return { res, body: await res.json() };
}
const admin = { "x-samjho-admin": TOKEN };

describe("/api/i18n/[lang] for visitors", () => {
  it("serves frozen lines and never calls Sarvam, even for missing lines", async () => {
    const { res, body } = await call("ta", "str:elder");
    expect(body.leaves.close).toBe("மூடு");
    expect(body.leaves.familyWord).toBeUndefined(); // the frozen line's English changed → not used
    expect(body.complete).toBe(false);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(calls).toHaveLength(0);
  });

  it("never shows a machine-translated safety line: unlocked → English + locked Hindi", async () => {
    const { body } = await call("ta", "str:safety");
    expect(body.leaves.levelHigh).toBe("High risk: stop now / बहुत खतरा: अभी रुकें");
    expect(body.leaves["golden.0"]).toBe("Never share an OTP, PIN, CVV or password with anyone.");
    expect(body.leaves.report1930).toContain("1930");
    expect(calls).toHaveLength(0);
  });

  it("a wrong admin token is treated as a visitor", async () => {
    const { body } = await call("ta", "str:elder", { "x-samjho-admin": "wrong-token-wrong-token!" });
    expect(body.qa).toBeUndefined();
    expect(calls).toHaveLength(0);
  });
});

describe("/api/i18n/[lang] admin run", () => {
  it("translates missing lines; safety lines only become candidates, never leaves", async () => {
    const { body } = await call("kn", "str:safety", admin);
    expect(body.leaves.levelHigh).toBe("High risk: stop now / बहुत खतरा: अभी रुकें");
    expect(body.candidates.levelHigh).toBe("த High risk: stop now");
    expect(body.safetyPaths).toContain("levelHigh");
    expect(body.qa.levelHigh.back).toBe("High risk: stop now"); // back-translated
    expect(body.chars).toBeGreaterThan(0);
  });

  it("QA rejects a translation that drops 'never' (the line stays English)", async () => {
    flaw = "lossy";
    const { body } = await call("te", "pack:otp", admin);
    const failed = Object.values(body.qa as Record<string, { ok: boolean; reasons: string[]; en: string }>).filter((r) => !r.ok);
    expect(failed.length).toBeGreaterThan(0);
    expect(failed.every((r) => /never|don't/i.test(r.en))).toBe(true);
    expect(failed.map((r) => r.reasons.join(" ")).join(" ")).toMatch(/negation lost/);
    expect(body.complete).toBe(false);
  });

  it("screen text is translated without back-translation (QA is for lessons and safety lines)", async () => {
    const { body } = await call("ml", "str:elder", admin);
    expect(calls.some((c) => c.to === "en-IN")).toBe(false);
    expect(body.leaves.close).toBe("த Close");
  });

  it("asks Sarvam once per line, then serves it from memory (to visitors too, for free)", async () => {
    await call("pa", "str:elder", admin);
    const n = calls.length;
    const visitor = await call("pa", "str:elder");
    expect(calls.length).toBe(n);
    expect(visitor.body.leaves.close).toBe("த Close");
  });
});

describe("/api/i18n/en (public English source)", () => {
  it("serves the part list and English leaves", async () => {
    const list = (await call("en", "list")).body.parts as string[];
    expect(list).toContain("str:ui");
    expect(list.some((p) => p.startsWith("pack:"))).toBe(true);
    expect((await call("en", "str:elder")).body.leaves.close).toBe("Close");
  });

  it("rejects unknown languages and parts", async () => {
    expect((await call("xx", "str:ui")).res.status).toBe(400);
    expect((await call("ta", "nope")).res.status).toBe(400);
  });
});
