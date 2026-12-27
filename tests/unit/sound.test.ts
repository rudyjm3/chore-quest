import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { playFeedbackSound, registerSounds } from "@/features/adventures/sound";

/** A minimal stand-in for the browser's Audio element that records what was played. */
const played: Array<{ src: string; volume: number }> = [];

class FakeAudio {
  src: string;
  volume = 1;
  preload = "";
  currentTime = 0;
  constructor(src = "") {
    this.src = src;
  }
  canPlayType(mime: string) {
    return mime === "audio/ogg" ? supported.ogg : supported.mp3;
  }
  play() {
    played.push({ src: this.src, volume: this.volume });
    return Promise.resolve();
  }
}

const supported = { ogg: "probably", mp3: "probably" };

beforeEach(() => {
  played.length = 0;
  supported.ogg = "probably";
  supported.mp3 = "probably";
  vi.stubGlobal("window", {});
  vi.stubGlobal("Audio", FakeAudio);
  registerSounds({
    tap: ["/a/tap.ogg", "/a/tap.mp3"],
    claim: ["/a/claim.ogg", "/a/claim.mp3"],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("playFeedbackSound", () => {
  it("plays the best supported registered file, quietly", () => {
    playFeedbackSound("tap", true);
    expect(played).toEqual([{ src: "/a/tap.ogg", volume: 0.7 }]);
  });

  it("falls back to the next format when the first cannot be decoded", () => {
    supported.ogg = "";
    playFeedbackSound("claim", true);
    expect(played.map((p) => p.src)).toEqual(["/a/claim.mp3"]);
  });

  it("plays nothing while sound is off, and never throws for a kind with no file", () => {
    playFeedbackSound("tap", false);
    expect(played).toEqual([]);
    expect(() => playFeedbackSound("fanfare", true)).not.toThrow();
    expect(played).toEqual([]);
  });

  it("replays from the start on every call", () => {
    playFeedbackSound("tap", true);
    playFeedbackSound("tap", true);
    expect(played).toHaveLength(2);
  });
});
