// The same first question is answered once by the AI. A stand-in answers: nothing here says how good the model is.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), connection: async () => {} }));
import { resetRestingForTests } from "@/server/understanding/groq";
import { resetRememberedForTests } from "@/server/understanding/remembered";
import { POST } from "./route";

let calls = 0;
let kind = "reply";
beforeEach(() => {
  calls = 0;
  kind = "reply";
  vi.stubEnv("GROQ_API_KEY", "gsk-test-not-real-0123");
  vi.stubEnv("LLM_PROVIDER", "groq");
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubGlobal("fetch", async () => {
    calls++;
    const content = JSON.stringify({ kind, factIds: [], reply: kind === "reply" ? `A pension is money you get every month. ${calls}` : "", warningSigns: [], points: [] });
    return Response.json({ choices: [{ finish_reason: "stop", message: { content } }], usage: {} });
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); resetRememberedForTests(); resetRestingForTests(); });

const ask = async (body: object) =>
  (await (await POST(new Request("http://local/api/answer", { method: "POST", body: JSON.stringify({ language: "en", ...body }) }))).json()) as { reply: string | null };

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

it("sends a banking note only when the words point to one, and answers without one as well", async () => {
  const sent: string[] = [];
  const answer = globalThis.fetch;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => { sent.push(String(init.body)); return answer(url, init); });
  expect((await ask({ text: "Who is a nominee?" })).reply).not.toBeNull();
  expect((await ask({ text: "The app asks for a new mpin again and again" })).reply).not.toBeNull();
  expect(sent[0]).toContain("Checked notes (for kind reply");
  expect(sent[1]).not.toContain("Checked notes (for kind reply");
});
