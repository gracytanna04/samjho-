import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { logEvent } from "./monitor";

describe("privacy-friendly monitoring", () => {
  it("keeps codes and numbers, drops free text (transcripts, IPs, sentences)", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logEvent("error", "stt.failed", { code: "provider_error", ms: 812, transcript: "મારો OTP 482913 છે", ip: "203.0.113.9 via proxy", path: "/api/stt" });
    const line = JSON.parse(spy.mock.calls[0][0] as string);
    expect(line).toMatchObject({ level: "error", event: "stt.failed", code: "provider_error", ms: 812, path: "/api/stt" });
    expect(line.transcript).toBeUndefined();
    expect(line.ip).toBeUndefined();
    spy.mockRestore();
  });
});
