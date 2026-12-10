# ADR 0024 — Database-backed public rate limits and puzzle backoff

Status: accepted (Phase 6 slice B). Spec: `docs/specs/phase-6-security.md`. Threat model: `docs/development/THREAT_MODEL.md`.

## Context

The child sign-in steps (family-code lookup, PIN) and `/api/health` are unauthenticated. Better Auth throttles only the parent
endpoints, and the per-child PIN lockout does not stop one client from probing many family codes or children. Separately, every wrong
puzzle answer inserted a `FAILED` `puzzle_attempt` row holding the submitted answer, so a child (or a script with a child session)
could grow that table without bound. The pilot has no Redis or third-party rate-limit service, and the non-goals rule one out.

## Decision

- **PostgreSQL holds the counters.** One generic table, `rate_limit_bucket`, keyed by `(scope, keyHash, windowStart)` (the composite
  primary key, so the upsert needs no generated id). `rate-limit.service.ts` counts with a single
  `INSERT … ON CONFLICT DO UPDATE SET count = count + 1 RETURNING count`. PostgreSQL serializes conflicting upserts on the row, so
  concurrent requests are counted exactly without an explicit transaction or advisory lock.
- **Fixed windows**, aligned to multiples of the window length (`src/lib/security/rate-limit.ts`): simple, one row per client per
  window, and a `Retry-After` that is easy to compute. A burst at a window boundary can reach twice the limit; acceptable for a
  backstop. Limits: family lookup 20/10 min, PIN sign-in 10/10 min, health 60/min.
- **No raw identifiers.** The client address is derived in one server-only helper from platform forwarding headers and stored only
  as `HMAC-SHA256(BETTER_AUTH_SECRET, "rate-limit" + scope + address)`. It is never logged. No family code, PIN, child id or answer
  is part of the key, so the table reveals nothing about which families or children were targeted.
- **Enforced at the action boundary.** Services cannot read request headers, so the public actions call `enforceRateLimit` first
  (before input parsing), and the action-coverage test requires that call. The error is the same `RATE_LIMITED` message whatever
  was typed. `/api/health` uses `consumeRateLimit` and answers 429 with `Retry-After`.
- **Puzzle backoff replaces failed-attempt history.** A household-scoped `puzzle_attempt_throttle` row per child and puzzle
  (`failedCount`, `lastFailedAt`, `nextAllowedAt`) is read and written inside the existing child-row-locked transaction, so
  concurrent submissions are counted one at a time. Three wrong answers are free; then the wait doubles from 2 to a 30-second cap;
  a wrong answer 15 minutes after the previous one starts a new sequence. A blocked submission verifies nothing. A correct answer
  creates the `COMPLETED` attempt (still the reward and idempotency record) and deletes the throttle row. No answer is stored,
  right or wrong (`attemptData` is left null for new rows).
- **Bounded growth.** The maintenance job deletes expired buckets and throttle rows idle for 24 hours, each in bounded batches.
- **CHECK constraints** (`count >= 1`, `expiresAt > windowStart`, `failedCount >= 1`, `nextAllowedAt >= lastFailedAt`) live in a
  separate hand-written migration.

## Alternatives considered

- **Redis / Upstash / a hosted limiter**: excluded by the spec for the pilot; adds a service and a secret.
- **In-memory counters**: useless on serverless (many short-lived instances).
- **Sliding window or token bucket**: more precise, but needs more rows or read-modify-write logic for little gain at pilot scale.
- **Keep `FAILED` rows and count them for backoff**: unbounded growth and stored answers; the spec asked to stop both.

## Consequences

- Each public request costs one small write. At pilot scale this is negligible; at larger scale, or under a real flood, Vercel
  Firewall (deployment layer) must absorb the traffic before it reaches the database.
- The limit is per client address. Families behind one NAT (a school, a shared Wi-Fi) share the child sign-in budget; requests with
  no usable forwarding header share one `unknown` bucket. A self-hosted deployment must sit behind a proxy that overwrites
  `x-forwarded-for`/`x-real-ip`, or the address can be spoofed.
- Existing `FAILED` attempt rows stay; new code no longer adds to them. They can be deleted in a later, separately reviewed change.
- Rollback: deploy the previous application and drop only `rate_limit_bucket` and `puzzle_attempt_throttle`. Nothing else in the
  schema changed.
