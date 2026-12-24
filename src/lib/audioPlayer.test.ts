import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loudness } from "./audioLevels";
import { allowSoundAfterTap, playQueue, stopAudio, subscribeAudio } from "./audioPlayer";

/** Stands in for the browser's audio element: "plays" a clip and ends at once. */
class FakeAudio {
  static made: FakeAudio[] = [];
  static played: string[] = [];
  /** Safari: only an element that was started during a tap may play later. */
  static inTap = false;
  static strict = false;
  src = "";
  allowed = false;
  playbackRate = 1;
  currentTime = 0;
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor() {
    FakeAudio.made.push(this);
  }
  play() {
    this.allowed ||= FakeAudio.inTap;
    if (FakeAudio.strict && !this.allowed) return Promise.reject(new DOMException("blocked", "NotAllowedError"));
    FakeAudio.played.push(this.src);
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
    FakeAudio.played = [];
    FakeAudio.strict = FakeAudio.inTap = false;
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
    expect(FakeAudio.played).toHaveLength(2);
    expect(FakeAudio.made).toHaveLength(1);
    expect(FakeAudio.made.every((a) => a.playbackRate === 1)).toBe(true);
    expect(webAudio).not.toHaveBeenCalled();
    expect(states).toContain("playing");
    expect(states.at(-1)).toBe("idle");
  });

  it("a reply that comes long after the tap still plays in Safari", async () => {
    FakeAudio.strict = true;
    for (const a of FakeAudio.made) a.allowed = false;
    const reply = () => playQueue(["one", "two"].map((t) => async () => new Blob([t])));
    await expect(reply()).rejects.toMatchObject({ code: "playback_failed" }); // no tap yet
    const page = new EventTarget();
    allowSoundAfterTap(page as unknown as Window);
    FakeAudio.inTap = true;
    page.dispatchEvent(new Event("click"));
    FakeAudio.inTap = false;
    await new Promise((r) => setTimeout(r, 5));
    FakeAudio.played = [];
    await reply();
    expect(FakeAudio.played).toHaveLength(2);
    page.dispatchEvent(new Event("click")); // once is enough
    expect(FakeAudio.played).toHaveLength(2);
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
