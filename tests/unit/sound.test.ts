import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type SoundModule = typeof import("@/features/adventures/sound");
let playFeedbackSound: SoundModule["playFeedbackSound"];
let prepareSounds: SoundModule["prepareSounds"];
let registerSounds: SoundModule["registerSounds"];

/** Minimal stand-ins for the browser's audio classes; they record what the player does. */
const started: Array<{ buffer: unknown; volume: number }> = [];
const fetched: string[] = [];
let ctxState: "suspended" | "running" = "suspended";
let resumes = 0;
let contexts = 0;

class FakeAudio {
  canPlayType(mime: string) {
    return mime === "audio/ogg" ? supported.ogg : supported.mp3;
  }
}
class FakeAudioContext {
  currentTime = 0;
  destination = {};
  constructor() {
    contexts += 1;
  }
  get state() {
    return ctxState;
  }
  resume() {
    resumes += 1;
    ctxState = "running";
    return Promise.resolve();
  }
  decodeAudioData(data: ArrayBuffer) {
    return Promise.resolve({ decoded: data.byteLength });
  }
  createGain() {
    const gain = { value: 0 };
    return { gain, connect: (n: unknown) => n };
  }
  createBufferSource() {
    const node: {
      buffer: unknown;
      connect: (n: { gain?: { value: number } }) => unknown;
      start: () => void;
      volume: number;
    } = {
      buffer: null,
      volume: 0,
      connect(n) {
        node.volume = n.gain?.value ?? 0;
        return { connect: () => undefined };
      },
      start() {
        started.push({ buffer: node.buffer, volume: node.volume });
      },
    };
    return node;
  }
  createOscillator() {
    return {
      type: "",
      frequency: { value: 0 },
      connect: () => ({ connect: () => undefined }),
      start: () => undefined,
      stop: () => undefined,
    };
  }
}

const supported = { ogg: "probably", mp3: "probably" };
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(async () => {
  started.length = 0;
  fetched.length = 0;
  ctxState = "suspended";
  resumes = 0;
  contexts = 0;
  supported.ogg = "probably";
  supported.mp3 = "probably";
  vi.stubGlobal("window", { AudioContext: FakeAudioContext });
  vi.stubGlobal("Audio", FakeAudio);
  vi.stubGlobal("fetch", (url: string) => {
    fetched.push(url);
    return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) });
  });
  // The player keeps one audio context for the page; a fresh module per test starts from none.
  vi.resetModules();
  ({ playFeedbackSound, prepareSounds, registerSounds } =
    await import("@/features/adventures/sound"));
  registerSounds({
    tap: ["/a/tap.ogg", "/a/tap.mp3"],
    claim: ["/a/claim.ogg", "/a/claim.mp3"],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("playFeedbackSound", () => {
  it("loads the best supported format after a tap, then plays it quietly", async () => {
    prepareSounds(true);
    await flush();
    expect(fetched.sort()).toEqual(["/a/claim.ogg", "/a/tap.ogg"]);
    playFeedbackSound("tap", true);
    expect(started).toEqual([{ buffer: { decoded: 8 }, volume: 0.7 }]);
  });

  it("falls back to the next format when the first cannot be decoded", async () => {
    supported.ogg = "";
    prepareSounds(true);
    await flush();
    expect(fetched.sort()).toEqual(["/a/claim.mp3", "/a/tap.mp3"]);
  });

  it("starts the one shared context from a tap, so a later server-response sound can play", async () => {
    prepareSounds(true);
    expect(contexts).toBe(1);
    expect(resumes).toBe(1);
    await flush();
    prepareSounds(true);
    playFeedbackSound("claim", true); // as after an awaited server action
    expect(contexts).toBe(1);
    expect(resumes).toBe(1); // already running: nothing more to unlock
    expect(started).toHaveLength(1);
  });

  it("plays and fetches nothing while sound is off", () => {
    prepareSounds(false);
    playFeedbackSound("tap", false);
    expect(fetched).toEqual([]);
    expect(started).toEqual([]);
    expect(contexts).toBe(0);
  });

  it("never throws for a kind with no file, and uses no chime for it", () => {
    expect(() => playFeedbackSound("fanfare", true)).not.toThrow();
    expect(started).toEqual([]);
  });

  it("falls back to the chime for solved when its file is not loaded yet", () => {
    expect(() => playFeedbackSound("solved", true)).not.toThrow();
  });
});
