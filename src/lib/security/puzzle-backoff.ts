/**
 * Child-friendly backoff for wrong puzzle answers (ADR 0024). Pure: the adventure service applies
 * it to the `puzzle_attempt_throttle` row under the child-row lock.
 */
export const PUZZLE_BACKOFF = {
  /** Wrong answers allowed with no wait. */
  freeAttempts: 3,
  maxDelaySeconds: 30,
  /** A wrong answer this long after the previous one starts a fresh sequence. */
  resetAfterSeconds: 15 * 60,
  /** Idle throttle rows older than this are deleted by maintenance. */
  pruneAfterSeconds: 24 * 60 * 60,
} as const;

export interface PuzzleThrottleState {
  failedCount: number;
  lastFailedAt: Date;
  nextAllowedAt: Date;
}

/** Wait after the `failedCount`-th consecutive wrong answer: 0, 0, 0, 2, 4, 8, 16, 30, 30, … */
export function puzzleBackoffDelaySeconds(failedCount: number): number {
  const over = failedCount - PUZZLE_BACKOFF.freeAttempts;
  if (over <= 0) return 0;
  return Math.min(PUZZLE_BACKOFF.maxDelaySeconds, 2 ** over);
}

/** The throttle state after one more wrong answer at `now`. */
export function nextPuzzleThrottle(
  previous: Pick<PuzzleThrottleState, "failedCount" | "lastFailedAt"> | null,
  now: Date,
): PuzzleThrottleState {
  const stale =
    !previous ||
    now.getTime() - previous.lastFailedAt.getTime() >= PUZZLE_BACKOFF.resetAfterSeconds * 1000;
  const failedCount = stale ? 1 : previous.failedCount + 1;
  return {
    failedCount,
    lastFailedAt: now,
    nextAllowedAt: new Date(now.getTime() + puzzleBackoffDelaySeconds(failedCount) * 1000),
  };
}

/** Whole seconds the child must still wait (0 when an answer may be checked now). */
export function puzzleRetryAfterSeconds(
  throttle: Pick<PuzzleThrottleState, "nextAllowedAt"> | null,
  now: Date,
): number {
  if (!throttle) return 0;
  return Math.max(0, Math.ceil((throttle.nextAllowedAt.getTime() - now.getTime()) / 1000));
}
