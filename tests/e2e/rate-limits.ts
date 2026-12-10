import "dotenv/config";

import { createPrismaClient } from "@/lib/db/prisma";
import { RATE_LIMITS } from "@/lib/security/rate-limit";

/**
 * The whole e2e suite signs children in from one address, which would exhaust the per-client
 * child sign-in limits (ADR 0024) part-way through. Clear only those buckets before a sign-in; the
 * limiter itself is covered by tests/integration/rate-limit.test.ts.
 */
export async function clearChildSignInRateLimits() {
  const db = createPrismaClient(process.env.DATABASE_URL ?? "");
  try {
    await db.rateLimitBucket.deleteMany({
      where: { scope: { in: [RATE_LIMITS.familyLookup.scope, RATE_LIMITS.childSignIn.scope] } },
    });
  } finally {
    await db.$disconnect();
  }
}
