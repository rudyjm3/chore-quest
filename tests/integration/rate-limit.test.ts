import { afterAll, beforeEach, describe, expect, it } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";
import { AppError } from "@/lib/errors";
import { RATE_LIMITS, type RateLimitRule } from "@/lib/security/rate-limit";
import {
  consumeRateLimit,
  enforceRateLimit,
  pruneRateLimitBuckets,
} from "@/server/services/rate-limit.service";

import { createPrismaClient } from "@/lib/db/prisma";

import { disconnectTestDb, testDb } from "../helpers/db";

const db: PrismaClient = testDb();
beforeEach(() => db.rateLimitBucket.deleteMany());
afterAll(() => disconnectTestDb());

const NOW = new Date("2026-12-10T10:01:00.000Z");
const RULE: RateLimitRule = { scope: "test-scope", limit: 3, windowSeconds: 600 };
const ADDRESS = "203.0.113.42";

async function consumeTimes(n: number, params: { address?: string; rule?: RateLimitRule } = {}) {
  const results = [];
  for (let i = 0; i < n; i += 1) {
    results.push(
      await consumeRateLimit(db, {
        rule: params.rule ?? RULE,
        clientAddress: params.address ?? ADDRESS,
        now: NOW,
      }),
    );
  }
  return results;
}

describe("public endpoint rate limits", () => {
  it("allows up to the limit in a window, then refuses with a retry delay", async () => {
    const results = await consumeTimes(4);
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false]);
    // Window 10:00–10:10, now 10:01.
    expect(results[3].retryAfterSeconds).toBe(540);
  });

  it("counts clients and scopes independently", async () => {
    await consumeTimes(3);
    expect((await consumeTimes(1, { address: "203.0.113.43" }))[0].allowed).toBe(true);
    const other: RateLimitRule = { ...RULE, scope: "other-scope" };
    expect((await consumeTimes(1, { rule: other }))[0].allowed).toBe(true);
    expect((await consumeTimes(1))[0].allowed).toBe(false);
  });

  it("starts counting again in the next window", async () => {
    await consumeTimes(4);
    const next = await consumeRateLimit(db, {
      rule: RULE,
      clientAddress: ADDRESS,
      now: new Date(NOW.getTime() + 600_000),
    });
    expect(next.allowed).toBe(true);
  });

  it("stores only an HMAC of the address, never the address", async () => {
    await consumeTimes(2);
    const rows = await db.rateLimitBucket.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ scope: "test-scope", count: 2 });
    expect(rows[0].keyHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(rows)).not.toContain(ADDRESS);
    expect(JSON.stringify(rows)).not.toContain("203.0.113");
  });

  it("counts atomically under concurrent requests", async () => {
    // Separate clients so the requests really run on different connections at once.
    const clients = Array.from({ length: 5 }, () => {
      const url = process.env.TEST_DATABASE_URL;
      if (!url) throw new Error("TEST_DATABASE_URL is not set");
      return createPrismaClient(url);
    });
    const rule: RateLimitRule = { scope: "test-concurrent", limit: 10, windowSeconds: 600 };
    try {
      const results = await Promise.all(
        Array.from({ length: 25 }, (_, i) =>
          consumeRateLimit(clients[i % clients.length], {
            rule,
            clientAddress: ADDRESS,
            now: NOW,
          }),
        ),
      );
      expect(results.filter((r) => r.allowed)).toHaveLength(10);
      const row = await db.rateLimitBucket.findFirstOrThrow({ where: { scope: rule.scope } });
      expect(row.count).toBe(25);
      expect(await db.rateLimitBucket.count({ where: { scope: rule.scope } })).toBe(1);
    } finally {
      await Promise.all(clients.map((c) => c.$disconnect()));
    }
  });

  it("enforceRateLimit throws RATE_LIMITED with the caller's message once over the limit", async () => {
    const enforce = () =>
      enforceRateLimit(db, {
        rule: RATE_LIMITS.childSignIn,
        clientAddress: ADDRESS,
        now: NOW,
        message: "Too many tries",
      });
    for (let i = 0; i < RATE_LIMITS.childSignIn.limit; i += 1) await enforce();
    const error = await enforce().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ code: "RATE_LIMITED", message: "Too many tries" });
  });

  it("prunes expired buckets only", async () => {
    await consumeTimes(1);
    await consumeRateLimit(db, {
      rule: RULE,
      clientAddress: ADDRESS,
      now: new Date(NOW.getTime() + 600_000),
    });
    // At 10:10 the 10:00 window has expired; the 10:10 window has not.
    const pruned = await pruneRateLimitBuckets(db, { now: new Date("2026-12-10T10:10:00.000Z") });
    expect(pruned).toBe(1);
    const left = await db.rateLimitBucket.findMany();
    expect(left.map((r) => r.windowStart.toISOString())).toEqual(["2026-12-10T10:10:00.000Z"]);
  });

  it("prunes a large backlog in bounded batches", async () => {
    for (let i = 0; i < 25; i += 1) {
      await consumeRateLimit(db, { rule: RULE, clientAddress: `198.51.100.${i}`, now: NOW });
    }
    const later = new Date(NOW.getTime() + 3_600_000);
    expect(await pruneRateLimitBuckets(db, { now: later, batchSize: 10, maxBatches: 2 })).toBe(20);
    expect(await db.rateLimitBucket.count()).toBe(5);
    expect(await pruneRateLimitBuckets(db, { now: later, batchSize: 10, maxBatches: 2 })).toBe(5);
  });
});
