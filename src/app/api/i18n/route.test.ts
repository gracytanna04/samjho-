// The translation route: frozen lines cost nothing; new lines are translated once, then
// served from memory; complete answers are CDN-cacheable; the English source is public.
// Sarvam is replaced by a fake fetch: this proves the plumbing, not translation quality.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => {} }));
vi.mock("@/i18n/extra/frozen.json", () => ({
  default: { ta: { "str:elder": { close: { en: "Close", t: "மூடு" }, familyWord: { en: "STALE ENGLISH", t: "பழைய" } } } },
}));

const calls: string[] = [];
const realFetch = globalThis.fetch;
beforeAll(() => {
  vi.stubEnv("SARVAM_API_KEY", "test-key-not-real");
  vi.stubEnv("SARVAM_API_BASE", "http://fake-sarvam.test");
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    calls.push(body.input);
    return new Response(JSON.stringify({ translated_text: `த ${body.input}` }), { status: 200 });
  }) as typeof fetch;
});
afterAll(() => {
  globalThis.fetch = realFetch;
  vi.unstubAllEnvs();
});

const call = async (lang: string, part: string) => {
  const { GET } = await import("./[lang]/route");
  const res = await GET(new Request(`http://x/api/i18n/${lang}?part=${encodeURIComponent(part)}`), { params: Promise.resolve({ lang }) });
  return { res, body: await res.json() };
};

describe("/api/i18n/[lang]", () => {
  it("uses a frozen line without calling Sarvam, and re-translates a line whose English changed", async () => {
    const { res, body } = await call("ta", "str:elder");
    expect(body.leaves.close).toBe("மூடு");
    const english = (await call("en", "str:elder")).body.leaves as Record<string, string>;
    const otherCloses = Object.entries(english).filter(([k, v]) => v === "Close" && k !== "close").length;
    expect(calls.filter((c) => c === "Close").length).toBe(otherCloses ? 1 : 0); // the frozen one never went out
    expect(body.leaves.familyWord).not.toBe("பழைய"); // its English is no longer "STALE ENGLISH"
    expect(body.complete).toBe(true);
    expect(res.headers.get("cache-control")).toContain("s-maxage=31536000");
  });

  it("asks Sarvam once per line, then serves it from memory", async () => {
    await call("kn", "str:elder");
    const n = calls.length;
    await call("kn", "str:elder");
    expect(calls.length).toBe(n);
  });

  it("serves the English source and the part list for the freeze script", async () => {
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
