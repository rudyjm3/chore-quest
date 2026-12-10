import { createHmac } from "node:crypto";

/**
 * Fixed-window rate limits for unauthenticated public endpoints (ADR 0024). Pure: window math and
 * key hashing only. Counting happens atomically in src/server/services/rate-limit.service.ts.
 */
export interface RateLimitRule {
  /** Stored in `rate_limit_bucket.scope`; a constant, never user input. */
  scope: string;
  /** Requests allowed per client per window. */
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMITS = {
  familyLookup: { scope: "family-lookup", limit: 20, windowSeconds: 600 },
  childSignIn: { scope: "child-signin", limit: 10, windowSeconds: 600 },
  health: { scope: "health", limit: 60, windowSeconds: 60 },
} as const satisfies Record<string, RateLimitRule>;

export interface FixedWindow {
  windowStart: Date;
  expiresAt: Date;
  /** Whole seconds until the window ends (at least 1), for `Retry-After`. */
  retryAfterSeconds: number;
}

export function fixedWindow(now: Date, windowSeconds: number): FixedWindow {
  const lengthMs = windowSeconds * 1000;
  const startMs = Math.floor(now.getTime() / lengthMs) * lengthMs;
  const endMs = startMs + lengthMs;
  return {
    windowStart: new Date(startMs),
    expiresAt: new Date(endMs),
    retryAfterSeconds: Math.max(1, Math.ceil((endMs - now.getTime()) / 1000)),
  };
}

/**
 * HMAC-SHA256 of scope and client address under a server secret. Only this hash is stored, so a
 * database reader cannot recover (or cheaply brute-force) the address.
 */
export function hashRateLimitKey(secret: string, scope: string, address: string): string {
  return createHmac("sha256", secret).update(`rate-limit\n${scope}\n${address}`).digest("hex");
}
