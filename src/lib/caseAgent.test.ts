import { describe, expect, it } from "vitest";
import { runCase, CaseStopped, type CaseDeps, type CaseEvent } from "./caseAgent";
import { SAMPLES } from "@/components/case/samples";

const base: CaseDeps = {
  toEngineText: async (t) => t,
  llmEnabled: async () => false,
  getHint: async () => null,
  online: () => true,
  now: () => 1_000,
};

async function run(text: string, deps: Partial<CaseDeps> = {}, lang: "en" | "gu" | "hi" = "en") {
  const events: CaseEvent[] = [];
  const out = await runCase(text, lang, { ...base, ...deps }, (e) => events.push(e));
  return { out, events };
}

describe("case agent", () => {
  it("emits each real step in order, each started before it is done", async () => {
    const { events } = await run(SAMPLES.kyc.text("en"));
    const kinds = events.filter((e) => e.state !== "running").map((e) => e.kind);
    expect(kinds).toEqual(["read", "hide", "links", "rules", "ai", "decide"]);
    for (const k of ["read", "hide", "links", "rules"]) {
      const i = events.findIndex((e) => e.kind === k && e.state === "running");
      const j = events.findIndex((e) => e.kind === k && e.state === "done");
      expect(i).toBeGreaterThanOrEqual(0);
      expect(j).toBeGreaterThan(i);
    }
  });

  it("the three samples give the expected answers from the real rules", async () => {
    const kyc = await run(SAMPLES.kyc.text("en"));
    const debit = await run(SAMPLES.debit.text("en"));
    const lost = await run(SAMPLES.lost.text("en"));
    const lostGu = await run(SAMPLES.lost.text("gu"), {}, "gu");
    expect(kyc.out.type === "verdict" && kyc.out.hybrid.verdict).toBe("stop");
    expect(debit.out.type === "verdict" && debit.out.hybrid.verdict).toBe("safe_looking");
    expect(lost.out.type === "verdict" && lost.out.hybrid.assessment.postIncident).toBe("money_lost");
    expect(lostGu.out.type === "verdict" && lostGu.out.hybrid.assessment.postIncident).toBe("money_lost");
  });

  it("names the link it found", async () => {
    const { events } = await run(SAMPLES.kyc.text("en"));
    expect(events.find((e) => e.kind === "links" && e.state === "done")?.note).toContain("sbi-kyc-update.in");
  });

  it("says the AI was off when it is off, and skips it offline", async () => {
    const off = await run("hello");
    expect(off.events.find((e) => e.kind === "ai")?.state).toBe("skipped");
    let asked = false;
    const offline = await run("hello", { online: () => false, llmEnabled: async () => { asked = true; return true; } });
    expect(asked).toBe(false);
    expect(offline.events.find((e) => e.kind === "ai")?.state).toBe("skipped");
  });

  it("the AI can add a warning sign but never lowers the rules", async () => {
    const raised = await run("Someone called about my account.", {
      llmEnabled: async () => true,
      getHint: async () => ({ intent: "safety", safetySignals: ["share_otp"], needsClarification: false }),
    });
    expect(raised.out.type === "verdict" && raised.out.hybrid.aiSignalsAdded).toContain("share_otp");
    const calm = await run(SAMPLES.kyc.text("en"), {
      llmEnabled: async () => true,
      getHint: async () => ({ intent: "safety", safetySignals: [], needsClarification: false }),
    });
    expect(calm.out.type === "verdict" && calm.out.hybrid.verdict).toBe("stop");
  });

  it("an AI that does not answer is reported, and the rules still decide", async () => {
    const { out, events } = await run(SAMPLES.kyc.text("en"), { llmEnabled: async () => true, getHint: async () => { throw new Error("x"); } });
    expect(events.find((e) => e.kind === "ai" && e.state !== "running")?.state).toBe("failed");
    expect(out.type === "verdict" && out.hybrid.verdict).toBe("stop");
  });

  it("stops when asked, before deciding", async () => {
    const c = new AbortController();
    const events: CaseEvent[] = [];
    const p = runCase("my OTP", "en", { ...base, toEngineText: async (t) => { c.abort(); return t; } }, (e) => events.push(e), c.signal);
    await expect(p).rejects.toBeInstanceOf(CaseStopped);
    expect(events.some((e) => e.kind === "decide")).toBe(false);
  });

  it("never sends a secret number to the AI", async () => {
    let seen = "";
    await run("He asked for OTP 482913 and card 4111 1111 1111 1111", { llmEnabled: async () => true, getHint: async (t) => { seen = t; return null; } });
    expect(seen).not.toContain("482913");
    expect(seen).not.toContain("4111 1111");
  });

  it("answers a plain banking question instead of judging it", async () => {
    const { out } = await run("How do I block my debit card?");
    expect(out.type).toBe("answer");
  });
});

describe("case agent with a screenshot", () => {
  it("uses the server's reading and the AI's opinion, which can only raise", async () => {
    const events: CaseEvent[] = [];
    const out = await runCase("Your parcel is held. Pay the fee here.", "en", base, (e) => events.push(e), undefined, {
      englishText: "Your parcel is held. Pay the fee here.",
      links: [],
      ai: { signals: ["send_money", "urgency_pressure"], confidence: "medium", needsClarification: false },
    });
    expect(events.find((e) => e.kind === "read" && e.state === "done")?.note).toContain("picture");
    expect(events.find((e) => e.kind === "ai" && e.state === "done")).toBeTruthy();
    expect(out.type === "verdict" && ["stop", "caution"].includes(out.hybrid.verdict)).toBe(true);
  });
});
