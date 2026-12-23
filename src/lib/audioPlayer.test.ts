import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loudness } from "./audioLevels";
import { playQueue, stopAudio, subscribeAudio } from "./audioPlayer";

/** Stands in for the browser's audio element: "plays" a clip and ends at once. */
class FakeAudio {
  static made: FakeAudio[] = [];
  playbackRate = 1;
  currentTime = 0;
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(readonly src: string) {
    FakeAudio.made.push(this);
  }
  play() {
    setTimeout(() => {
      this.onplaying?.();
      this.onended?.();
    });
    return Promise.resolve();
  }
  pause() {}
}

const webAudio = vi.fn();

describe("audio player", () => {
  beforeEach(() => {
    FakeAudio.made = [];
    webAudio.mockClear();
    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("AudioContext", webAudio);
  });
  afterEach(() => {
    stopAudio();
    vi.unstubAllGlobals();
  });

  it("plays every clip untouched: no Web Audio on the way, no speeding up", async () => {
    const states: string[] = [];
    const off = subscribeAudio((s) => states.push(s.state));
    await playQueue(["one", "two"].map((t) => async () => new Blob([t])));
    off();
    expect(FakeAudio.made).toHaveLength(2);
    expect(FakeAudio.made.every((a) => a.playbackRate === 1)).toBe(true);
    expect(webAudio).not.toHaveBeenCalled();
    expect(states).toContain("playing");
    expect(states.at(-1)).toBe("idle");
  });
});

describe("the moving bars", () => {
  it("are high where the clip is loud and still where it is silent", () => {
    const rate = 8_000;
    const clip = new Float32Array(rate * 2).map((_, i) => (i < rate ? 0 : Math.sin(i) * 0.5)); // one silent second, one loud one
    const bars = new Uint8Array(8);
    loudness(clip, rate, 0.5, bars);
    expect(Math.max(...bars)).toBe(0);
    loudness(clip, rate, 1.5, bars);
    expect(Math.min(...bars)).toBeGreaterThan(100);
  });
  it("do not fail before the start or after the end of the clip", () => {
    const bars = new Uint8Array(8);
    loudness(new Float32Array(100), 8_000, 0, bars);
    loudness(new Float32Array(100), 8_000, 99, bars);
    expect([...bars]).toEqual(new Array(8).fill(0));
  });
});
