import { describe, expect, it } from "vitest";

import {
  PUZZLE_BACKOFF,
  nextPuzzleThrottle,
  puzzleBackoffDelaySeconds,
  puzzleRetryAfterSeconds,
} from "@/lib/security/puzzle-backoff";

const T0 = new Date("2026-12-10T10:00:00.000Z");
const at = (seconds: number) => new Date(T0.getTime() + seconds * 1000);

describe("puzzle backoff delays", () => {
  it("lets the first three wrong answers through, then doubles up to 30 seconds", () => {
    const delays = [1, 2, 3, 4, 5, 6, 7, 8, 9, 20].map(puzzleBackoffDelaySeconds);
    expect(delays).toEqual([0, 0, 0, 2, 4, 8, 16, 30, 30, 30]);
  });

  it("uses the approved constants", () => {
    expect(PUZZLE_BACKOFF).toEqual({
      freeAttempts: 3,
      maxDelaySeconds: 30,
      resetAfterSeconds: 15 * 60,
      pruneAfterSeconds: 24 * 60 * 60,
    });
  });
});

describe("nextPuzzleThrottle", () => {
  it("starts a sequence on the first wrong answer", () => {
    expect(nextPuzzleThrottle(null, T0)).toEqual({
      failedCount: 1,
      lastFailedAt: T0,
      nextAllowedAt: T0,
    });
  });

  it("counts consecutive wrong answers and sets the next allowed time", () => {
    let state = nextPuzzleThrottle(null, T0);
    state = nextPuzzleThrottle(state, at(1));
    state = nextPuzzleThrottle(state, at(2));
    expect(state).toMatchObject({ failedCount: 3, nextAllowedAt: at(2) });
    state = nextPuzzleThrottle(state, at(3));
    expect(state).toEqual({ failedCount: 4, lastFailedAt: at(3), nextAllowedAt: at(5) });
  });

  it("resets the sequence when the last wrong answer is at least 15 minutes old", () => {
    const old = { failedCount: 9, lastFailedAt: T0 };
    expect(nextPuzzleThrottle(old, at(15 * 60 - 1)).failedCount).toBe(10);
    expect(nextPuzzleThrottle(old, at(15 * 60))).toEqual({
      failedCount: 1,
      lastFailedAt: at(15 * 60),
      nextAllowedAt: at(15 * 60),
    });
  });
});

describe("puzzleRetryAfterSeconds", () => {
  it("is zero when not blocked and rounds a wait up to whole seconds", () => {
    expect(puzzleRetryAfterSeconds(null, T0)).toBe(0);
    expect(puzzleRetryAfterSeconds({ nextAllowedAt: T0 }, T0)).toBe(0);
    expect(puzzleRetryAfterSeconds({ nextAllowedAt: at(-5) }, T0)).toBe(0);
    expect(puzzleRetryAfterSeconds({ nextAllowedAt: new Date(T0.getTime() + 1500) }, T0)).toBe(2);
  });
});
