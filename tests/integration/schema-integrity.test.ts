import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { localDateToDb } from "@/lib/utils/dates";

import { disconnectTestDb, resetHouseholdData, testDb } from "../helpers/db";
import {
  createChildFixture,
  createFamilyFixture,
  createOccurrenceFixture,
  createTaskFixture,
} from "../helpers/fixtures";

const db = testDb();

beforeEach(() => resetHouseholdData(db));
afterAll(() => disconnectTestDb());

describe("database integrity", () => {
  it("rejects a child without a family (foreign key)", async () => {
    await expect(
      db.child.create({
        data: { familyId: "0193b2f0-0000-7000-8000-000000000000", displayName: "Ghost" },
      }),
    ).rejects.toThrow();
  });

  it("a user can only be a member of a family once", async () => {
    const { family, user } = await createFamilyFixture(db);
    await expect(
      db.familyMember.create({ data: { familyId: family.id, userId: user.id } }),
    ).rejects.toThrow(/Unique/);
  });

  it("an assignment has at most one occurrence per local date", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    const task = await createTaskFixture(db, family.id);
    const { assignment } = await createOccurrenceFixture(db, {
      familyId: family.id,
      childId: child.id,
      taskId: task.id,
      localDate: "2026-11-10",
    });
    await expect(
      db.taskOccurrence.create({
        data: {
          familyId: family.id,
          assignmentId: assignment.id,
          childId: child.id,
          localDate: localDateToDb("2026-11-10"),
          pointsSnapshot: 5,
        },
      }),
    ).rejects.toThrow(/Unique/);
  });

  it("an activity completion must reference exactly one matching source (CHECK)", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    await expect(
      db.activityCompletion.create({
        data: {
          familyId: family.id,
          childId: child.id,
          sourceType: "TASK_OCCURRENCE",
          localDate: localDateToDb("2026-11-10"),
          completedAt: new Date(),
        },
      }),
    ).rejects.toThrow();
  });

  it("an occurrence can be completed only once (unique source)", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    const task = await createTaskFixture(db, family.id);
    const { occurrence } = await createOccurrenceFixture(db, {
      familyId: family.id,
      childId: child.id,
      taskId: task.id,
      localDate: "2026-11-10",
    });
    const data = {
      familyId: family.id,
      childId: child.id,
      sourceType: "TASK_OCCURRENCE" as const,
      taskOccurrenceId: occurrence.id,
      localDate: localDateToDb("2026-11-10"),
      completedAt: new Date(),
    };
    await db.activityCompletion.create({ data });
    await expect(db.activityCompletion.create({ data })).rejects.toThrow(/Unique/);
  });

  it("wallet balances and ledger amounts are constrained", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    await expect(
      db.rewardWallet.create({
        data: { familyId: family.id, childId: child.id, currency: "POINTS", balance: -1 },
      }),
    ).rejects.toThrow();
    await expect(
      db.rewardLedgerEntry.create({
        data: {
          familyId: family.id,
          childId: child.id,
          currency: "POINTS",
          amount: 0,
          balanceAfter: 0,
          sourceType: "PARENT_ADJUSTMENT",
          sourceId: "x",
          sourceKey: "x",
        },
      }),
    ).rejects.toThrow();
  });

  it("days of week are constrained to 0..6", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    const task = await createTaskFixture(db, family.id);
    await expect(
      db.taskAssignment.create({
        data: {
          familyId: family.id,
          taskId: task.id,
          childId: child.id,
          frequency: "SPECIFIC_DAYS",
          daysOfWeek: [7],
          startDate: localDateToDb("2026-11-10"),
        },
      }),
    ).rejects.toThrow();
  });

  it("deleting a family cascades household data but keeps reference data", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    const task = await createTaskFixture(db, family.id);
    await createOccurrenceFixture(db, {
      familyId: family.id,
      childId: child.id,
      taskId: task.id,
      localDate: "2026-11-10",
    });
    await db.family.delete({ where: { id: family.id } });
    expect(await db.taskOccurrence.count()).toBe(0);
    expect(await db.child.count()).toBe(0);
    expect(await db.taskPreset.count()).toBeGreaterThan(0);
  });

  it("rolls back every write when a transaction fails", async () => {
    const { family } = await createFamilyFixture(db);
    await expect(
      db.$transaction(async (tx) => {
        await tx.child.create({ data: { familyId: family.id, displayName: "Temp" } });
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await db.child.count({ where: { familyId: family.id } })).toBe(0);
  });
});

describe("family_invitation constraints (migration family_invitation_constraints)", () => {
  const base = (familyId: string, tokenHash: string) => ({
    familyId,
    email: "invitee@example.test",
    tokenHash,
    expiresAt: new Date(Date.now() + 86_400_000),
  });

  it("cannot invite someone as OWNER", async () => {
    const { family } = await createFamilyFixture(db);
    await expect(
      db.familyInvitation.create({ data: { ...base(family.id, "h1"), role: "OWNER" } }),
    ).rejects.toThrow(/guardian_only|check/i);
  });

  it("cannot be both accepted and revoked, and acceptance needs a user", async () => {
    const { family, user } = await createFamilyFixture(db);
    await expect(
      db.familyInvitation.create({
        data: {
          ...base(family.id, "h2"),
          acceptedAt: new Date(),
          acceptedById: user.id,
          revokedAt: new Date(),
        },
      }),
    ).rejects.toThrow(/single_outcome|check/i);
    await expect(
      db.familyInvitation.create({ data: { ...base(family.id, "h3"), acceptedAt: new Date() } }),
    ).rejects.toThrow(/accepted_has_user|check/i);
  });

  it("allows only one open invitation per family and email, but a new one after revoking", async () => {
    const { family } = await createFamilyFixture(db);
    const first = await db.familyInvitation.create({ data: base(family.id, "h4") });
    await expect(db.familyInvitation.create({ data: base(family.id, "h5") })).rejects.toThrow(
      /Unique/,
    );
    await db.familyInvitation.update({ where: { id: first.id }, data: { revokedAt: new Date() } });
    await expect(db.familyInvitation.create({ data: base(family.id, "h6") })).resolves.toBeTruthy();
  });

  it("token hashes are unique", async () => {
    const a = await createFamilyFixture(db);
    const b = await createFamilyFixture(db);
    await db.familyInvitation.create({ data: base(a.family.id, "same") });
    await expect(db.familyInvitation.create({ data: base(b.family.id, "same") })).rejects.toThrow(
      /Unique/,
    );
  });
});

describe("phase 3 constraints", () => {
  it("a notification needs exactly one recipient", async () => {
    const { family, user } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    const base = { familyId: family.id, kind: "SUBMISSION_PENDING" as const, title: "t" };
    await expect(db.notification.create({ data: base })).rejects.toThrow(/one_recipient/);
    await expect(
      db.notification.create({
        data: { ...base, recipientUserId: user.id, recipientChildId: child.id },
      }),
    ).rejects.toThrow(/one_recipient/);
    await expect(
      db.notification.create({ data: { ...base, recipientUserId: user.id } }),
    ).resolves.toBeTruthy();
  });

  it("notification dedupe keys are unique per recipient, not global", async () => {
    const a = await createFamilyFixture(db);
    const b = await createFamilyFixture(db);
    const make = (familyId: string, userId: string) =>
      db.notification.create({
        data: {
          familyId,
          recipientUserId: userId,
          kind: "SUBMISSION_PENDING",
          title: "t",
          dedupeKey: "k",
        },
      });
    await make(a.family.id, a.user.id);
    await expect(make(a.family.id, a.user.id)).rejects.toThrow(/Unique/);
    await expect(make(b.family.id, b.user.id)).resolves.toBeTruthy();
  });

  it("reward stock cannot be negative and a goal assignment target must be positive", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    await expect(
      db.rewardDefinition.create({
        data: { familyId: family.id, title: "r", costPoints: 5, stock: -1 },
      }),
    ).rejects.toThrow(/stock_nonneg/);
    const goal = await db.goal.create({
      data: { familyId: family.id, title: "g", type: "TOTAL_COUNT", targetCount: 3 },
    });
    await expect(
      db.goalAssignment.create({
        data: {
          familyId: family.id,
          goalId: goal.id,
          childId: child.id,
          startDate: localDateToDb("2026-11-01"),
          targetOverride: 0,
        },
      }),
    ).rejects.toThrow(/target_override/);
  });
});

describe("routine step partial unique indexes (ADR 0011)", () => {
  it("active steps are unique by order and by task; retired steps free both", async () => {
    const { family } = await createFamilyFixture(db);
    const [a, b, c] = [
      await createTaskFixture(db, family.id, { title: "A" }),
      await createTaskFixture(db, family.id, { title: "B" }),
      await createTaskFixture(db, family.id, { title: "C" }),
    ];
    const routine = await db.routine.create({ data: { familyId: family.id, name: "R" } });
    const first = await db.routineStep.create({
      data: { routineId: routine.id, taskId: a.id, sortOrder: 1 },
    });
    await expect(
      db.routineStep.create({ data: { routineId: routine.id, taskId: b.id, sortOrder: 1 } }),
    ).rejects.toThrow(/Unique/);
    await expect(
      db.routineStep.create({ data: { routineId: routine.id, taskId: a.id, sortOrder: 2 } }),
    ).rejects.toThrow(/Unique/);
    await db.routineStep.update({ where: { id: first.id }, data: { retiredAt: new Date() } });
    await expect(
      db.routineStep.create({ data: { routineId: routine.id, taskId: a.id, sortOrder: 1 } }),
    ).resolves.toBeTruthy();
    await expect(
      db.routineStep.create({ data: { routineId: routine.id, taskId: c.id, sortOrder: 1 } }),
    ).rejects.toThrow(/Unique/);
  });
});

describe("phase 6 security limits (ADR 0024)", () => {
  const T0 = new Date("2026-12-10T10:00:00.000Z");
  const later = (s: number) => new Date(T0.getTime() + s * 1000);

  it("rate-limit buckets count at least one request and end after they start", async () => {
    await db.rateLimitBucket.deleteMany();
    const base = { scope: "schema-test", keyHash: "b".repeat(64), windowStart: T0 };
    await expect(
      db.rateLimitBucket.create({ data: { ...base, count: 0, expiresAt: later(60) } }),
    ).rejects.toThrow(/rate_limit_bucket_count_positive_chk/);
    await expect(db.rateLimitBucket.create({ data: { ...base, expiresAt: T0 } })).rejects.toThrow(
      /rate_limit_bucket_window_chk/,
    );
    await expect(
      db.rateLimitBucket.create({ data: { ...base, expiresAt: later(60) } }),
    ).resolves.toBeTruthy();
    await db.rateLimitBucket.deleteMany();
  });

  it("a puzzle throttle row records at least one failure and never allows before it", async () => {
    const { family } = await createFamilyFixture(db);
    const { child } = await createChildFixture(db, family.id);
    const puzzle = await db.puzzleDefinition.findFirstOrThrow();
    const base = { familyId: family.id, childId: child.id, puzzleId: puzzle.id, lastFailedAt: T0 };
    await expect(
      db.puzzleAttemptThrottle.create({ data: { ...base, failedCount: 0, nextAllowedAt: T0 } }),
    ).rejects.toThrow(/puzzle_attempt_throttle_failed_count_positive_chk/);
    await expect(
      db.puzzleAttemptThrottle.create({
        data: { ...base, failedCount: 1, nextAllowedAt: later(-1) },
      }),
    ).rejects.toThrow(/puzzle_attempt_throttle_next_allowed_chk/);
    await db.puzzleAttemptThrottle.create({ data: { ...base, failedCount: 1, nextAllowedAt: T0 } });
    // One row per child and puzzle.
    await expect(
      db.puzzleAttemptThrottle.create({ data: { ...base, failedCount: 2, nextAllowedAt: T0 } }),
    ).rejects.toThrow(/Unique/);
  });
});
