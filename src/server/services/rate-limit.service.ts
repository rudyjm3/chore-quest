import type { DbClient } from "@/lib/db/prisma";
import { getServerEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { fixedWindow, hashRateLimitKey, type RateLimitRule } from "@/lib/security/rate-limit";

/**
 * Database-backed fixed-window limits for unauthenticated public endpoints (ADR 0024). A best-effort
 * application backstop; Vercel Firewall is the deployment-layer control. Only an HMAC of the client
 * address is stored, never the address, and nothing here is logged.
 */
export interface RateLimitResult {
  allowed: boolean;
  count: number;
  retryAfterSeconds: number;
}

/**
 * Count one request and report whether it is within the limit. A single INSERT … ON CONFLICT DO
 * UPDATE … RETURNING statement, so concurrent requests are counted exactly (row lock on conflict).
 */
export async function consumeRateLimit(
  db: DbClient,
  params: { rule: RateLimitRule; clientAddress: string; now?: Date },
): Promise<RateLimitResult> {
  const { rule, clientAddress } = params;
  const window = fixedWindow(params.now ?? new Date(), rule.windowSeconds);
  const keyHash = hashRateLimitKey(getServerEnv().BETTER_AUTH_SECRET, rule.scope, clientAddress);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "rate_limit_bucket" ("scope", "keyHash", "windowStart", "count", "expiresAt")
    VALUES (${rule.scope}, ${keyHash}, ${window.windowStart}, 1, ${window.expiresAt})
    ON CONFLICT ("scope", "keyHash", "windowStart")
    DO UPDATE SET "count" = "rate_limit_bucket"."count" + 1
    RETURNING "count"`;
  const row = rows[0];
  if (!row) throw new AppError("INTERNAL", "Something went wrong. Please try again.");
  const count = Number(row.count);
  return { allowed: count <= rule.limit, count, retryAfterSeconds: window.retryAfterSeconds };
}

/** Like consumeRateLimit, but throws RATE_LIMITED (with the caller's generic message) when over. */
export async function enforceRateLimit(
  db: DbClient,
  params: { rule: RateLimitRule; clientAddress: string; now?: Date; message: string },
): Promise<void> {
  const result = await consumeRateLimit(db, params);
  if (!result.allowed) throw new AppError("RATE_LIMITED", params.message);
}

const PRUNE_BATCH = 1000;
const PRUNE_MAX_BATCHES = 50;

/**
 * Delete buckets whose window has ended (maintenance). Bounded: at most `maxBatches` deletes of
 * `batchSize` rows per run, so a flood of distinct clients cannot make one huge statement.
 */
export async function pruneRateLimitBuckets(
  db: DbClient,
  options: { now?: Date; batchSize?: number; maxBatches?: number } = {},
): Promise<number> {
  const now = options.now ?? new Date();
  const batchSize = options.batchSize ?? PRUNE_BATCH;
  const maxBatches = options.maxBatches ?? PRUNE_MAX_BATCHES;
  let deleted = 0;
  for (let batch = 0; batch < maxBatches; batch += 1) {
    // Composite primary key: delete a bounded batch by its key columns.
    const count = await db.$executeRaw`
      DELETE FROM "rate_limit_bucket"
      WHERE ("scope", "keyHash", "windowStart") IN (
        SELECT "scope", "keyHash", "windowStart" FROM "rate_limit_bucket"
        WHERE "expiresAt" <= ${now}
        ORDER BY "expiresAt"
        LIMIT ${batchSize}
      )`;
    deleted += count;
    if (count < batchSize) break;
  }
  return deleted;
}
