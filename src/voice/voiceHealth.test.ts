import { afterEach, describe, expect, it } from "vitest";
import { isVoiceResting, noteVoiceFailure, resetVoiceHealth, voiceRestingReason } from "./voiceHealth";

afterEach(() => resetVoiceHealth());

describe("voice health (graceful degradation)", () => {
  it("rests after the service is down, then recovers", () => {
    const t0 = 1_000_000;
    expect(noteVoiceFailure("provider_error", t0)).toBe(true);
    expect(isVoiceResting(t0 + 1000)).toBe(true);
    expect(isVoiceResting(t0 + 2 * 60_000 + 1)).toBe(false);
  });
  it("rests for an hour when the daily budget is used up", () => {
    noteVoiceFailure("budget_exhausted", 0);
    expect(isVoiceResting(59 * 60_000)).toBe(true);
  });
  it("does not rest for user-side problems", () => {
    expect(noteVoiceFailure("no_speech")).toBe(false);
    expect(noteVoiceFailure("mic_denied")).toBe(false);
    expect(isVoiceResting()).toBe(false);
    expect(voiceRestingReason()).toBeNull();
  });
});
