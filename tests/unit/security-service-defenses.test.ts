import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/prisma", () => ({ prisma: {} }));
vi.mock("@/lib/env", () => ({
  getServerEnv: () => ({ BETTER_AUTH_SECRET: "test-secret-that-is-long-enough-0123456789" }),
}));

import { RATE_LIMITS } from "@/lib/security/rate-limit";
import { clearPuzzleThrottle, prunePuzzleThrottles } from "@/server/services/adventure.service";
import { consumeRateLimit } from "@/server/services/rate-limit.service";

describe("security service defensive behavior", () => {
  it("fails closed if an atomic rate-limit increment unexpectedly returns no row", async () => {
    const db = {
      $queryRaw: vi.fn().mockResolvedValue([]),
    } as unknown as Parameters<typeof consumeRateLimit>[0];

    await expect(
      consumeRateLimit(db, {
        rule: RATE_LIMITS.health,
        clientAddress: "198.51.100.1",
        now: new Date("2026-12-10T12:00:00.000Z"),
      }),
    ).rejects.toMatchObject({
      code: "INTERNAL",
      message: "Something went wrong. Please try again.",
    });
  });

  it("rechecks expiry while deleting selected puzzle throttles", async () => {
    const deleteMany = vi.fn().mockResolvedValue({ count: 1 });
    const db = {
      puzzleAttemptThrottle: {
        findMany: vi.fn().mockResolvedValue([{ id: "throttle-1" }]),
        deleteMany,
      },
    } as unknown as Parameters<typeof prunePuzzleThrottles>[0];
    const now = new Date("2026-12-10T12:00:00.000Z");

    await prunePuzzleThrottles(db, { now, batchSize: 10, maxBatches: 1 });

    expect(deleteMany).toHaveBeenCalledWith({
      where: {
        id: { in: ["throttle-1"] },
        lastFailedAt: { lte: new Date("2026-12-09T12:00:00.000Z") },
      },
    });
  });

  it("tolerates maintenance deleting a throttle before correct-answer cleanup", async () => {
    const deleteMany = vi.fn().mockResolvedValue({ count: 0 });
    const db = {
      puzzleAttemptThrottle: { deleteMany },
    } as unknown as Parameters<typeof clearPuzzleThrottle>[0];

    await expect(clearPuzzleThrottle(db, "already-deleted")).resolves.toBeUndefined();
    expect(deleteMany).toHaveBeenCalledWith({ where: { id: "already-deleted" } });
  });
});
