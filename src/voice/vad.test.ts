import { describe, expect, it } from "vitest";
import { createSilenceDetector, rmsOf } from "./vad";

/** Feeds [rms, durationMs] segments at 50 ms steps; returns the time it fired (or null). */
function run(segments: [number, number][], opts = {}) {
  const d = createSilenceDetector(opts);
  let t = 0;
  for (const [rms, ms] of segments) {
    for (let i = 0; i < ms; i += 50) {
      if (d.update(rms, t)) return t;
      t += 50;
    }
  }
  return null;
}

describe("end-of-speech detection", () => {
  it("stops ~1.5 s after speech ends (quick, but room for a short pause)", () => {
    const at = run([[0.005, 300], [0.2, 1500], [0.005, 4000]]);
    expect(at).not.toBeNull();
    expect(at!).toBeGreaterThanOrEqual(1800 + 1450);
    expect(at!).toBeLessThanOrEqual(1800 + 1600);
  });
  it("a 1-second thinking pause does not stop the mic", () => {
    expect(run([[0.005, 300], [0.2, 1000], [0.005, 1000], [0.2, 800]])).toBeNull();
  });
  it("does not stop on silence alone (user hasn't spoken yet)", () => {
    expect(run([[0.005, 5000]])).toBeNull();
  });
  it("does not stop after a tiny noise burst", () => {
    expect(run([[0.005, 300], [0.3, 150], [0.005, 3000]])).toBeNull();
  });
  it("short pauses inside a sentence don't stop it", () => {
    expect(run([[0.005, 300], [0.2, 800], [0.005, 700], [0.2, 800], [0.005, 600]])).toBeNull();
  });
  it("adapts to background noise", () => {
    // noisy room: background 0.05, speech 0.3
    const at = run([[0.05, 300], [0.3, 1000], [0.05, 3500]]);
    expect(at).not.toBeNull();
    // in the same room, background alone never counts as speech
    expect(run([[0.05, 300], [0.06, 4000]])).toBeNull();
  });
  it("fires only once", () => {
    const d = createSilenceDetector();
    let fired = 0;
    const feed: [number, number][] = [[0.005, 300], [0.2, 1000], [0.005, 5000]];
    let t = 0;
    for (const [rms, ms] of feed) for (let i = 0; i < ms; i += 50) { if (d.update(rms, t)) fired++; t += 50; }
    expect(fired).toBe(1);
  });
  it("rms of silence is 0 and of a full-scale wave is high", () => {
    expect(rmsOf(new Uint8Array(64).fill(128))).toBe(0);
    const wave = new Uint8Array(64).map((_, i) => (i % 2 ? 255 : 0));
    expect(rmsOf(wave)).toBeGreaterThan(0.9);
  });
});
