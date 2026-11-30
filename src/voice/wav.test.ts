import { describe, expect, it } from "vitest";
import { encodeWav, toMono16k } from "./wav";

describe("wav", () => {
  it("writes a valid 16 kHz mono PCM header", async () => {
    const blob = encodeWav(new Float32Array(1600), 16000);
    const view = new DataView(await blob.arrayBuffer());
    expect(blob.type).toBe("audio/wav");
    expect(blob.size).toBe(44 + 3200);
    expect(String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3))).toBe("RIFF");
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16000);
  });

  it("downmixes stereo 48 kHz to mono 16 kHz", () => {
    const left = new Float32Array(48000).fill(0.5);
    const right = new Float32Array(48000).fill(-0.5);
    const out = toMono16k([left, right], 48000);
    expect(out.length).toBe(16000);
    expect(out[100]).toBeCloseTo(0);
  });
});
