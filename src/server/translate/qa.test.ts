import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { qaCheck } from "./qa";

describe("translation QA (back-translation checks)", () => {
  const en = "Never share your OTP with anyone. Banks never ask for it.";
  it("passes a faithful round trip", () => {
    expect(qaCheck(en, "த Never share your OTP with anyone. Banks never ask for it.", "Never share your OTP with anyone. Banks never ask for it.").ok).toBe(true);
  });
  it("fails when 'never share' comes back as 'share'", () => {
    const r = qaCheck("Never share your OTP.", "த share your OTP.", "Share your OTP.");
    expect(r.ok).toBe(false);
    expect(r.reasons.join()).toMatch(/negation lost/);
  });
  it("fails when numbers change", () => {
    expect(qaCheck("Call 1930 now.", "த Call 1903 now.", "Call 1903 now.").reasons.join()).toMatch(/numbers changed/);
  });
  it("fails when an instruction is added", () => {
    expect(qaCheck("Hang up the phone.", "த ...", "Hang up the phone and share the code.").reasons.join()).toMatch(/instruction added: share/);
  });
  it("fails when a glossary term is spelled out", () => {
    expect(qaCheck("Your OTP is secret.", "உங்கள் ஓடிபி ரகசியம்.", "Your OTP is secret.").reasons.join()).toMatch(/glossary/);
  });
});
