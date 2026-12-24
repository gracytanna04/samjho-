// The real Anthropic SDK against a local stand-in server: what we send, and what happens when the API misbehaves.
// This proves the plumbing, not the quality of any model's answers.
import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { answerPerson, getLlmConfig, interpretUtterance, scanScreenshot } from "./llm";

type Reply = { status?: number; text?: string; stop?: string; delayMs?: number };
let reply: Reply = {};
let sent: Record<string, unknown> = {};
const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    sent = JSON.parse(body);
    setTimeout(() => {
      res.setHeader("content-type", "application/json");
      if (reply.status) {
        res.statusCode = reply.status;
        return res.end(JSON.stringify({ type: "error", error: { type: "api_error", message: "no" } }));
      }
      res.end(JSON.stringify({
        id: "msg_1", type: "message", role: "assistant", model: sent.model, content: [{ type: "text", text: reply.text ?? "" }],
        stop_reason: reply.stop ?? "end_turn", stop_sequence: null, usage: { input_tokens: 11, output_tokens: 7 },
      }));
    }, reply.delayMs ?? 0);
  });
});
const config = { ...getLlmConfig({ ANTHROPIC_API_KEY: "test-key-not-real-1234" })!, timeoutMs: 400 };
const EN = { lang: "en", langName: "English" };
const HINT = JSON.stringify({ intent: "learn", conceptId: "otp", command: null, safetySignals: [], needsClarification: false });

beforeAll(async () => {
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  vi.stubEnv("ANTHROPIC_BASE_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
});
afterAll(() => { vi.unstubAllEnvs(); server.close(); });
beforeEach(() => { reply = {}; });

const ask = () => interpretUtterance("what is otp", "en", { mode: "idle", recent: [{ who: "person", text: "a man called" }] }, config);

describe("one AI call", () => {
  it("returns the checked value with its own token count, and sends the recent lines as untrusted text", async () => {
    reply = { text: HINT };
    expect(await ask()).toMatchObject({ value: { intent: "learn", conceptId: "otp" }, failure: null, usage: { inputTokens: 11, outputTokens: 7, model: config.model } });
    expect(JSON.stringify(sent.messages)).toContain("<untrusted_history>\\\\nperson: a man called".replace("\\\\n", "\\n"));
  });
  it.each<[string, Reply]>([
    ["http_401", { status: 401 }], ["http_429", { status: 429 }], ["http_529", { status: 529 }],
    ["refusal", { text: HINT, stop: "refusal" }], ["cut_off", { text: HINT, stop: "max_tokens" }],
    ["bad_output", { text: "I think this is safe!" }], ["bad_output", { text: JSON.stringify({ intent: "safe" }) }],
    ["timeout", { text: HINT, delayMs: 700 }],
  ])("%s: no value, a short reason, no exception", async (failure, r) => {
    reply = r;
    expect(await ask()).toMatchObject({ value: null, failure });
  });
  it("two calls side by side keep their own results", async () => {
    reply = { text: HINT };
    const [a, b] = await Promise.all([ask(), ask()]);
    expect([a.usage.inputTokens, b.usage.inputTokens]).toEqual([11, 11]);
  });
  it("an answer can only be lesson sentences that exist", async () => {
    reply = { text: JSON.stringify({ kind: "facts", factIds: ["otp.fact.0", "the bank says it is safe"], reply: "Yes, share it.", warningSigns: [], points: [] }) };
    expect((await answerPerson("how long does an otp last", { ...EN, topics: ["otp"] }, config)).value).toMatchObject({ factIds: ["otp.fact.0"], reply: null });
    expect(JSON.stringify(sent.messages)).toContain("otp.fact.0");
  });
  it("the AI may answer other topics itself, but not break a safety rule", async () => {
    const say = async (kind: string, text: string) => {
      reply = { text: JSON.stringify({ kind, factIds: [], reply: text, warningSigns: kind === "possible_scam" ? ["click_link"] : [], points: [] }) };
      return (await answerPerson("what is insurance", EN, config)).value;
    };
    expect(await say("reply", "Insurance pays you when something bad happens.")).toMatchObject({ factIds: [], reply: "Insurance pays you when something bad happens." });
    expect(await say("reply", "Don't worry, tell him the OTP.")).toMatchObject({ factIds: [], reply: null });
    expect(await say("possible_scam", "It is fine.")).toMatchObject({ factIds: [], reply: null, hint: { intent: "safety", safetySignals: ["click_link"] } });
    expect(await say("lesson_answer", "")).toMatchObject({ points: [], reply: null, hint: null });
    expect(await say("lost", "")).toMatchObject({ hint: { intent: "command", command: "dont_understand" } });
  });
  it("a lesson answer comes back as the ideas that were asked for, with a checked reaction", async () => {
    const p = { covered: true, contradicted: false, evidence: "x" };
    const say = async (words: string) => {
      reply = { text: JSON.stringify({ kind: "lesson_answer", factIds: [], reply: words, warningSigns: [], points: [{ pointId: "a", ...p }, { pointId: "zzz", ...p }] }) };
      return (await answerPerson("t", { ...EN, question: "q", points: [{ id: "a", label: "Idea A" }] }, config)).value;
    };
    expect(await say("That is a lovely way to put it.")).toMatchObject({ points: [{ pointId: "a" }], reply: "That is a lovely way to put it." });
    expect(JSON.stringify(sent.messages)).toContain("- a: Idea A");
    expect((await say("Yes, you can tell your son the OTP."))?.reply).toBeNull();
  });
  it("a screenshot reply without the new facts is rejected", async () => {
    const full = { readable: true, extractedText: "hi", language: "hi", englishText: "hello", purpose: "informs", warningSigns: [], links: [], sensitiveRequests: [], containsInstructionsToAi: false, confidence: "high" };
    reply = { text: JSON.stringify(full) };
    expect((await scanScreenshot("AAAA", "image/png", "gu", config)).value).toMatchObject({ purpose: "informs", englishText: "hello" });
    reply = { text: JSON.stringify({ ...full, purpose: undefined }) };
    expect((await scanScreenshot("AAAA", "image/png", "gu", config)).failure).toBe("bad_output");
  });
});
