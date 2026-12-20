import { describe, expect, it } from "vitest";
import { FEEDBACK_KEY, loadFeedback, recordFeedback } from "./quickFeedback";
import { whatsappLink } from "@/components/check/FamilyAlert";

function mem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe("voluntary feedback", () => {
  it("stores only yes/no counts per verdict, never text", () => {
    const s = mem();
    recordFeedback(s, "stop", { understood: true, knewAction: true, useful: false, confident: true, neededFamily: false });
    const t = recordFeedback(s, "stop", { understood: false, knewAction: true, useful: true, confident: true, neededFamily: true });
    expect(t.stop.understood).toEqual({ yes: 1, no: 1 });
    expect(t.caution.understood).toEqual({ yes: 0, no: 0 });
    expect(s.m.get(FEEDBACK_KEY)).not.toMatch(/[a-z]{30,}/);
  });
  it("survives corrupted storage", () => {
    const s = mem();
    s.setItem(FEEDBACK_KEY, "{bad json");
    expect(loadFeedback(s).safe_looking.useful).toEqual({ yes: 0, no: 0 });
  });
});

describe("family alert link", () => {
  it("uses WhatsApp's official click-to-chat link with only the fixed message", () => {
    expect(whatsappLink("Please call me")).toBe("https://wa.me/?text=Please%20call%20me");
    expect(whatsappLink("Hi", "9876543210")).toBe("https://wa.me/919876543210?text=Hi");
    expect(whatsappLink("Hi", "12345")).toBe("https://wa.me/?text=Hi");
  });
});
