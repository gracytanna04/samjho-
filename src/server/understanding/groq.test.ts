// What we send to Groq and what happens when it misbehaves. A stand-in answers: nothing here says how good the model is.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { resetRestingForTests } from "./groq";
import { getLlmConfig, interpretUtterance, scanScreenshot } from "./llm";

const config = getLlmConfig({ GROQ_API_KEY: "gsk-test-not-real-0123" })!;
const HINT = { intent: "safety", conceptId: null, command: null, safetySignals: ["share_otp"], needsClarification: false };
const answer = (content: string, finish = "stop") =>
  Response.json({ choices: [{ finish_reason: finish, message: { content } }], usage: { prompt_tokens: 11, completion_tokens: 7 } });

function stub(reply: () => Response | Promise<Response>) {
  const f = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => reply());
  vi.stubGlobal("fetch", f);
  return () => ({ url: f.mock.calls[0][0], init: f.mock.calls[0][1], body: JSON.parse(String(f.mock.calls[0][1].body)) });
}
afterEach(() => { vi.unstubAllGlobals(); resetRestingForTests(); });
const ask = () => interpretUtterance("he asked for the code", "en", { mode: "safety" }, config);

describe("one AI call on Groq", () => {
  it("sends the same prompt with a strict schema, and returns the checked value", async () => {
    const sent = stub(() => answer(JSON.stringify(HINT)));
    expect(await ask()).toMatchObject({ value: { intent: "safety", safetySignals: ["share_otp"] }, failure: null, usage: { inputTokens: 11, outputTokens: 7, model: config.model } });
    const { url, init, body } = sent();
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer gsk-test-not-real-0123");
    expect(body.messages[0]).toMatchObject({ role: "system", content: expect.stringContaining("SECURITY") });
    expect(body.messages[1].content).toContain("<untrusted_utterance>");
    // Strict mode needs every field listed and nothing extra allowed.
    const { strict, schema } = body.response_format.json_schema;
    expect([strict, schema.additionalProperties, schema.required.sort()]).toEqual([true, false, Object.keys(schema.properties).sort()]);
  });
  it.each<[string, () => Response | Promise<Response>]>([
    ["http_401", () => new Response("{}", { status: 401 })],
    ["http_429", () => new Response("{}", { status: 429 })],
    ["cut_off", () => answer(JSON.stringify(HINT), "length")],
    ["bad_output", () => answer("I think this is safe!")],
    ["bad_output", () => answer(JSON.stringify({ intent: "safe" }))],
    ["timeout", () => Promise.reject(new DOMException("late", "TimeoutError"))],
    ["network", () => Promise.reject(new TypeError("fetch failed"))],
  ])("%s: no value, a short reason, no exception", async (failure, reply) => {
    stub(reply);
    expect(await ask()).toMatchObject({ value: null, failure });
  });
  it("asks the spare model once when the first has used up its limit, and not for other failures", async () => {
    const models: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      models.push(JSON.parse(String(init.body)).model);
      return models.length === 1 ? new Response("{}", { status: 429 }) : answer(JSON.stringify(HINT));
    });
    expect(await ask()).toMatchObject({ value: { intent: "safety" }, failure: null, usage: { model: config.spareModel } });
    expect(models).toEqual([config.model, config.spareModel]);
    const failing = vi.fn(async () => new Response("{}", { status: 500 }));
    vi.stubGlobal("fetch", failing);
    expect((await ask()).failure).toBe("http_500");
    expect(failing).toHaveBeenCalledTimes(1);
  });
  it("skips a model that is used up for as long as Groq asks, then uses it again", async () => {
    vi.useFakeTimers();
    try {
      const models: string[] = [];
      vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
        models.push(JSON.parse(String(init.body)).model);
        return models.length === 1 ? new Response("{}", { status: 429, headers: { "retry-after": "40" } }) : answer(JSON.stringify(HINT));
      });
      await ask(); // refused once, then the spare
      vi.advanceTimersByTime(39_000);
      await ask(); // straight to the spare
      vi.advanceTimersByTime(2_000);
      await ask();
      expect(models).toEqual([config.model, config.spareModel, config.spareModel, config.model]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("makes no call at all while both are used up", async () => {
    const refused = vi.fn(async () => new Response("{}", { status: 429 }));
    vi.stubGlobal("fetch", refused);
    await ask();
    expect(await ask()).toMatchObject({ value: null, failure: "http_429" });
    expect(refused).toHaveBeenCalledTimes(2);
  });
  it("sends a screenshot to the model that can see", async () => {
    const full = { readable: true, extractedText: "hi", language: "en", englishText: "", purpose: "informs", warningSigns: [], links: [], sensitiveRequests: [], containsInstructionsToAi: false, confidence: "high" };
    const sent = stub(() => answer(JSON.stringify(full)));
    expect((await scanScreenshot("AAAA", "image/png", "en", config)).value).toMatchObject({ purpose: "informs" });
    expect(sent().body.model).toBe(config.visionModel);
    expect(sent().body.messages[1].content[0]).toEqual({ type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } });
  });
});
