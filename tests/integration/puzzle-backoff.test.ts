import { afterAll, beforeEach, describe, expect, it } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";
import { AppError } from "@/lib/errors";
import {
  claimChapterReward,
  prunePuzzleThrottles,
  submitPuzzleAnswer,
} from "@/server/services/adventure.service";
import { runScheduledMaintenance } from "@/server/services/maintenance.service";
import { getWallets } from "@/server/services/reward.service";

import { disconnectTestDb, resetHouseholdData, testDb } from "../helpers/db";
import { chapterId, household, puzzleId } from "../helpers/pirate";

const db: PrismaClient = testDb();
beforeEach(() => resetHouseholdData(db));
afterAll(() => disconnectTestDb());

const WRONG = { sequence: ["S", "N"] };
const RIGHT = { sequence: ["N", "E", "S", "W"] };
const T0 = new Date("2026-12-10T10:00:00.000Z");
const at = (seconds: number) => new Date(T0.getTime() + seconds * 1000);

/** Children with the Parrot Island compass puzzle available. */
async function ready(names: string[] = ["Ada", "Bea"]) {
  const h = await household(names);
  const homePort = await chapterId("home-port");
  for (const kid of h.kids) {
    await h.approve(kid.child.id, "CHORE", 3);
    await claimChapterReward(db, kid.ctx, homePort);
    await h.approve(kid.child.id, "CHORE", 4);
  }
  return { ...h, puzzle: await puzzleId("compass-puzzle") };
}

type Ready = Awaited<ReturnType<typeof ready>>;
type Kid = Ready["kids"][number];

const submit = (kid: Kid, puzzle: string, answer: unknown, now: Date) =>
  submitPuzzleAnswer(db, kid.ctx, puzzle, answer, { now });

const throttleOf = (kid: Kid, puzzle: string) =>
  db.puzzleAttemptThrottle.findUnique({
    where: { childId_puzzleId: { childId: kid.child.id, puzzleId: puzzle } },
  });

async function expectRateLimited(promise: Promise<unknown>) {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(AppError);
  expect(error).toMatchObject({ code: "RATE_LIMITED" });
  expect((error as AppError).message).not.toMatch(/\d/);
}

describe("puzzle wrong-answer backoff", () => {
  it("allows three wrong answers with no wait, then waits 2 seconds", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    for (let i = 0; i < 3; i += 1) {
      expect((await submit(ada, puzzle, WRONG, T0)).correct).toBe(false);
    }
    expect(await throttleOf(ada, puzzle)).toMatchObject({ failedCount: 3, nextAllowedAt: T0 });

    // The fourth is checked (no wait yet) and starts the backoff.
    const fourth = await submit(ada, puzzle, WRONG, T0);
    expect(fourth).toMatchObject({ correct: false, feedback: expect.any(String) });
    expect(await throttleOf(ada, puzzle)).toMatchObject({ failedCount: 4, nextAllowedAt: at(2) });

    await expectRateLimited(submit(ada, puzzle, WRONG, at(1)));
    // A blocked try is not counted.
    expect(await throttleOf(ada, puzzle)).toMatchObject({ failedCount: 4, nextAllowedAt: at(2) });

    await submit(ada, puzzle, WRONG, at(2));
    expect(await throttleOf(ada, puzzle)).toMatchObject({ failedCount: 5, nextAllowedAt: at(6) });
  });

  it("doubles the wait up to a 30 second cap", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    let now = T0;
    const waits: number[] = [];
    for (let i = 0; i < 10; i += 1) {
      await submit(ada, puzzle, WRONG, now);
      const t = await throttleOf(ada, puzzle);
      if (!t) throw new Error("throttle row missing");
      waits.push((t.nextAllowedAt.getTime() - now.getTime()) / 1000);
      now = t.nextAllowedAt;
    }
    expect(waits).toEqual([0, 0, 0, 2, 4, 8, 16, 30, 30, 30]);
  });

  it("starts over after 15 minutes without a wrong answer", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    for (let i = 0; i < 4; i += 1) await submit(ada, puzzle, WRONG, T0);
    await submit(ada, puzzle, WRONG, at(15 * 60));
    expect(await throttleOf(ada, puzzle)).toMatchObject({
      failedCount: 1,
      lastFailedAt: at(15 * 60),
      nextAllowedAt: at(15 * 60),
    });
  });

  it("stores no answer and adds no FAILED attempt rows for wrong answers", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    let now = T0;
    for (let i = 0; i < 12; i += 1) {
      await submit(ada, puzzle, WRONG, now);
      now = (await throttleOf(ada, puzzle))?.nextAllowedAt ?? now;
    }
    expect(await db.puzzleAttempt.count({ where: { childId: ada.child.id } })).toBe(0);
    expect(await db.puzzleAttemptThrottle.count({ where: { childId: ada.child.id } })).toBe(1);
    const row = await throttleOf(ada, puzzle);
    expect(JSON.stringify(row)).not.toMatch(/"S"|"N"|sequence/);
  });

  it("a blocked correct answer is not checked and grants nothing", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    for (let i = 0; i < 4; i += 1) await submit(ada, puzzle, WRONG, T0);
    const coins = (await getWallets(db, ada.child.id)).COINS;
    await expectRateLimited(submit(ada, puzzle, RIGHT, at(1)));
    expect(await db.puzzleAttempt.count({ where: { childId: ada.child.id } })).toBe(0);
    expect((await getWallets(db, ada.child.id)).COINS).toBe(coins);
  });

  it("a correct answer completes once, rewards once and clears the throttle", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    for (let i = 0; i < 4; i += 1) await submit(ada, puzzle, WRONG, T0);
    const coins = (await getWallets(db, ada.child.id)).COINS;

    const right = await submit(ada, puzzle, RIGHT, at(2));
    expect(right).toMatchObject({ correct: true, alreadyCompleted: false });
    expect(await throttleOf(ada, puzzle)).toBeNull();
    const earned = (await getWallets(db, ada.child.id)).COINS - coins;
    expect(earned).toBeGreaterThan(0);

    const again = await submit(ada, puzzle, RIGHT, at(3));
    expect(again).toMatchObject({ correct: true, alreadyCompleted: true });
    expect((await getWallets(db, ada.child.id)).COINS - coins).toBe(earned);
    const attempts = await db.puzzleAttempt.findMany({ where: { childId: ada.child.id } });
    expect(attempts).toHaveLength(1);
    expect(attempts[0].status).toBe("COMPLETED");
    // The submitted answer is not stored, even when it is right.
    expect(JSON.stringify(attempts[0].attemptData ?? null)).not.toMatch(/"N"|sequence/);
  });

  it("is per child and per family", async () => {
    const one = await ready(["Ada", "Bea"]);
    const two = await ready(["Cy"]);
    const [ada, bea] = one.kids;
    const [cy] = two.kids;
    for (let i = 0; i < 4; i += 1) await submit(ada, one.puzzle, WRONG, T0);
    await expectRateLimited(submit(ada, one.puzzle, WRONG, at(1)));

    // A sibling and a child in another family can still answer at the same moment.
    expect((await submit(bea, one.puzzle, WRONG, at(1))).correct).toBe(false);
    expect((await submit(cy, two.puzzle, RIGHT, at(1))).correct).toBe(true);
    expect(await throttleOf(bea, one.puzzle)).toMatchObject({
      familyId: one.family.id,
      failedCount: 1,
    });
    expect(await throttleOf(ada, one.puzzle)).toMatchObject({
      familyId: one.family.id,
      failedCount: 4,
    });
    expect(await db.puzzleAttemptThrottle.count({ where: { familyId: two.family.id } })).toBe(0);
  });

  it("concurrent wrong answers are counted one at a time under the child lock", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    const [ada] = kids;
    const results = await Promise.allSettled(
      Array.from({ length: 6 }, () => submit(ada, puzzle, WRONG, T0)),
    );
    // Three free, the fourth starts the wait, the rest are refused.
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(4);
    expect(await throttleOf(ada, puzzle)).toMatchObject({ failedCount: 4 });
  });

  it("maintenance prunes throttle rows idle for 24 hours", async () => {
    const { kids, puzzle } = await ready(["Ada", "Bea"]);
    const [ada, bea] = kids;
    await submit(ada, puzzle, WRONG, T0);
    await submit(bea, puzzle, WRONG, at(3600));
    const pruned = await prunePuzzleThrottles(db, { now: at(24 * 3600) });
    expect(pruned).toBe(1);
    expect(await throttleOf(ada, puzzle)).toBeNull();
    expect(await throttleOf(bea, puzzle)).not.toBeNull();
  });

  it("the scheduled job prunes stale throttle rows and expired rate-limit buckets", async () => {
    const { kids, puzzle } = await ready(["Ada"]);
    await submit(kids[0], puzzle, WRONG, T0);
    await db.rateLimitBucket.deleteMany();
    await db.rateLimitBucket.create({
      data: {
        scope: "test-scope",
        keyHash: "a".repeat(64),
        windowStart: T0,
        expiresAt: at(60),
      },
    });
    const summary = await runScheduledMaintenance(db, { now: at(2 * 24 * 3600) });
    expect(summary).toMatchObject({ puzzleThrottlesPruned: 1, rateLimitBucketsPruned: 1 });
    expect(await db.puzzleAttemptThrottle.count()).toBe(0);
    expect(await db.rateLimitBucket.count()).toBe(0);
  });
});
