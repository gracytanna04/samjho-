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
  it("stops ~0.7 s after speech ends (answers right away)", () => {
    const at = run([[0.005, 300], [0.2, 1500], [0.005, 4000]]);
    expect(at).not.toBeNull();
    expect(at!).toBeGreaterThanOrEqual(1800 + 650);
    expect(at!).toBeLessThanOrEqual(1800 + 800);
  });
  it("a short breath between words does not stop the mic", () => {
    expect(run([[0.005, 300], [0.2, 1000], [0.005, 400], [0.2, 800]])).toBeNull();
  });
  it("does not stop on silence alone (user hasn't spoken yet)", () => {
    expect(run([[0.005, 5000]])).toBeNull();
  });
  it("does not stop after a knock", () => {
    expect(run([[0.005, 300], [0.3, 50], [0.005, 3000]])).toBeNull();
  });
  it('stops after a very short answer like "હા" (it used to listen for a whole minute)', () => {
    const at = run([[0.005, 600], [0.2, 200], [0.005, 5000]]);
    expect(at).not.toBeNull();
    expect(at!).toBeLessThanOrEqual(800 + 1300);
  });
  it("the start beep is not an answer: someone may still be thinking", () => {
    expect(run([[0.05, 350], [0.005, 10_000]])).toBeNull();
    const at = run([[0.05, 250], [0.005, 3000], [0.2, 250], [0.005, 5000]]);
    expect(at!).toBeGreaterThan(3500);
  });
  it("a short first word followed by the rest is not cut off", () => {
    expect(run([[0.005, 300], [0.2, 200], [0.005, 900], [0.2, 800]])).toBeNull();
  });
  it("still stops when a fan or TV starts after the mic opens", () => {
    for (const noise of [0.03, 0.07]) {
      const at = run([[0.003, 500], [noise, 1500], [0.3, 1500], [noise, 5000]]);
      expect(at).not.toBeNull();
      expect(at!).toBeGreaterThanOrEqual(3500 + 600);
      expect(at!).toBeLessThanOrEqual(3500 + 1500);
    }
  });
  it("a fan alone is not an answer", () => {
    expect(run([[0.003, 1000], [0.05, 10_000]])).toBeNull();
  });
  it("hears a quiet speaker to the end", () => {
    const at = run([[0.003, 300], [0.02, 1500], [0.003, 3000]]);
    expect(at!).toBeGreaterThanOrEqual(1800 + 600);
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
    expect(rmsOf(new Float32Array(64))).toBe(0);
    const wave = new Float32Array(64).map((_, i) => (i % 2 ? 1 : -1));
    expect(rmsOf(wave)).toBeGreaterThan(0.9);
  });
});

describe("talking straight away", () => {
  it("still stops when speech starts during the noise check", async () => {
    const { createSilenceDetector } = await import("./vad");
    const d = createSilenceDetector();
    let t = 0, stopped: number | null = null;
    const feed = (rms: number, ms: number) => { for (let i = 0; i < ms; i += 50) { t += 50; if (d.update(rms, t) && stopped === null) stopped = t; } };
    feed(0.25, 1500); // speaking from the very first moment
    feed(0.005, 2000);
    expect(stopped).not.toBeNull();
  });
});
