import { describe, expect, it } from "vitest";
import { nextVoiceState, type VoiceEvent, type VoiceState } from "./conversationState";

const run = (events: VoiceEvent["type"][], start: VoiceState = "IDLE") =>
  events.reduce<VoiceState>((s, e) => nextVoiceState(s, { type: e } as VoiceEvent), start);

describe("voice state machine", () => {
  it("follows the happy path", () => {
    expect(run(["MIC_PRESSED"])).toBe("PERMISSION_REQUESTED");
    expect(run(["MIC_PRESSED", "PERMISSION_GRANTED"])).toBe("LISTENING");
    expect(run(["MIC_PRESSED", "PERMISSION_GRANTED", "STOP_LISTENING", "TRANSCRIBED", "AUDIO_STARTED"])).toBe("SPEAKING");
    expect(run(["MIC_PRESSED", "PERMISSION_GRANTED", "STOP_LISTENING", "TRANSCRIBED", "AUDIO_STARTED", "AUDIO_DONE"])).toBe("IDLE");
  });
  it("can be interrupted while speaking, then listen again", () => {
    expect(run(["INTERRUPT"], "SPEAKING")).toBe("INTERRUPTED");
    expect(run(["INTERRUPT", "MIC_PRESSED"], "SPEAKING")).toBe("PERMISSION_REQUESTED");
  });
  it("lets the user tap the mic while Samjho is speaking (barge-in)", () => {
    expect(run(["MIC_PRESSED"], "SPEAKING")).toBe("PERMISSION_REQUESTED");
  });
  it("goes to ERROR on permission denial and recovers on retry", () => {
    expect(run(["MIC_PRESSED", "FAIL"])).toBe("ERROR");
    expect(run(["MIC_PRESSED", "FAIL", "MIC_PRESSED"])).toBe("PERMISSION_REQUESTED");
  });
  it("ignores events that don't apply (no fake states)", () => {
    expect(run(["AUDIO_DONE"], "LISTENING")).toBe("LISTENING");
    expect(run(["STOP_LISTENING"], "IDLE")).toBe("IDLE");
  });
  it("typed input skips listening and goes straight to responding", () => {
    expect(run(["TRANSCRIBED"])).toBe("RESPONDING");
  });
});
