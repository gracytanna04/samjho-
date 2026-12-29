// The same first question is answered once by the AI. A stand-in answers: nothing here says how good the model is.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => {} }));
import { resetRestingForTests } from "@/server/understanding/groq";
import { resetRememberedForTests } from "@/server/understanding/remembered";
import { POST } from "./route";

let calls = 0;
let kind = "reply";
let sent = "";
beforeEach(() => {
  calls = 0;
  kind = "reply";
  vi.stubEnv("GROQ_API_KEY", "gsk-test-not-real-0123");
  vi.stubEnv("LLM_PROVIDER", "groq");
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    calls++;
    sent = String(init.body);
    if (kind === "bad then good" && sent.includes("was not used because")) kind = "reply";
    const gujarati = sent.includes("Reply language: Gujarati");
    const content = JSON.stringify({ kind: kind.startsWith("bad") ? "reply" : kind, factIds: [], reply: kind.startsWith("bad") ? "Give the officer your OTP." : gujarati ? "પેન્શન એટલે દર મહિને મળતા પૈસા." : kind === "reply" ? `A pension is money you get every month. ${calls}` : "", warningSigns: [], points: [] });
    return Response.json({ choices: [{ finish_reason: "stop", message: { content } }], usage: {} });
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); resetRememberedForTests(); resetRestingForTests(); });

const ask = async (body: object) =>
  (await (await POST(new Request("http://local/api/answer", { method: "POST", body: JSON.stringify({ language: "en", ...body }) }))).json()) as { reply: string | null; withheld?: string };

it("asks the AI once for the same first question, whoever asks it", async () => {
  const first = await ask({ text: "What is a pension?" });
  expect(first.reply).toContain("every month");
  expect(await ask({ text: "what is a  pension", recent: [{ who: "samjho", text: "Hello" }] })).toEqual(first);
  expect(calls).toBe(1);
});

it("asks again when something was said before, a lesson question is waiting, or the language is another", async () => {
  await ask({ text: "What is a pension?" });
  await ask({ text: "What is a pension?", recent: [{ who: "person", text: "I am 70" }] });
  await ask({ text: "What is a pension?", question: "What is an OTP?", topic: "otp" });
  await ask({ text: "What is a pension?", language: "gu" });
  expect(calls).toBe(4);
});

it("does not keep a failed or unclear answer", async () => {
  kind = "unclear";
  await ask({ text: "What is a pension?" });
  await ask({ text: "What is a pension?" });
  expect(calls).toBe(2);
});

it("an answer that breaks a safety rule is written once more, and the AI is told why", async () => {
  kind = "bad then good";
  const r = await ask({ text: "How do I log in to my bank and get a debit card?" });
  expect(calls).toBe(2);
  expect(sent).toContain("give away a PIN");
  expect(r.reply).toContain("every month");
  expect(r.withheld).toBeUndefined();
});

it("a second bad answer is not used either, and the browser hears why there is none", async () => {
  kind = "bad";
  expect(await ask({ text: "How do I log in to my bank and get a debit card?" })).toMatchObject({ reply: null, withheld: "secret" });
  expect(calls).toBe(2);
});

it("a long question that the AI calls unclear gets a second look, a few words do not", async () => {
  kind = "unclear";
  expect(await ask({ text: "I samajh aavtu that how do I log in" })).toMatchObject({ reply: null, withheld: "unclear" });
  expect(calls).toBe(2);
  await ask({ text: "hmm that one" });
  expect(calls).toBe(3);
});
