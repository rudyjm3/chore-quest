# Phase 6B: security hardening

Status: approved by the owner on 2026-12-01 for implementation as the next build slice.

## Goal

Harden the local MVP before pilot families use it. Add a strict nonce-based Content Security Policy, HSTS, database-backed abuse controls for public child-auth and health endpoints, child-friendly puzzle backoff without unbounded failed-attempt rows, dependency scanning, action-auth coverage, and a written threat model.

## Non-goals

- No Redis or third-party rate-limit service.
- No parent 2FA, WAF vendor integration, penetration test, or production deployment.
- No changes to gameplay rewards, puzzle answers, child-session format, or Better Auth parent throttles.
- No production image integration in this PR; art candidates remain a separate reviewed workflow.
- Do not log or persist raw IP addresses, PINs, puzzle answers, session tokens, family codes, emails, or child data in rate-limit records.

## Required design

### 1. Nonce-based CSP and HSTS

Follow the installed Next.js 16 guide at `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` rather than older middleware examples.

- Extend `src/proxy.ts` to generate a fresh cryptographically random nonce for each document request.
- Put the nonce and CSP on the forwarded request headers so Next can nonce framework scripts, and put the same CSP on the response.
- Expand the proxy matcher from only parent/child routes to document routes while excluding API routes, static/image assets, favicon and prefetch requests as recommended by Next 16.
- Preserve the current optimistic parent/child cookie redirects. Authorization remains in layouts/actions.
- Use a production policy equivalent to:
  - `default-src 'self'`
  - `script-src 'self' 'nonce-…' 'strict-dynamic'`; add `'unsafe-eval'` only in development
  - `style-src 'self' 'nonce-…'`
  - `style-src-attr 'unsafe-inline'` because three existing React components use dynamic style attributes
  - `img-src 'self' blob: data:`
  - `font-src 'self'`
  - `connect-src 'self'`
  - `media-src 'self'`
  - `object-src 'none'`
  - `base-uri 'self'`
  - `form-action 'self'`
  - `frame-ancestors 'none'`
  - `upgrade-insecure-requests` in production only
- Force request-time rendering at the root using the supported Next 16 API so nonce injection works on routes that are currently static.
- Add HSTS through `next.config.ts`: `max-age=31536000; includeSubDomains` in production responses only. Keep existing security headers.
- Put CSP construction in a small pure helper with unit tests for production, development, nonce replacement, and absence of newlines.
- Add proxy tests proving the response and forwarded request use the same nonce/CSP and that route redirects retain CSP.

### 2. Database-backed public-endpoint rate limits

Add one generic database model and service. All writes stay in `src/server/services`, and exported service functions take `db: DbClient` first.

Suggested model fields:

- `scope` string
- `keyHash` string
- `windowStart` timestamp
- `count` integer
- `expiresAt` timestamp
- composite uniqueness on `(scope, keyHash, windowStart)`
- expiry index for pruning

The exact schema may vary if a smaller concurrency-safe design is found.

Rules:

- Derive a client address from platform forwarding headers in one server-only helper. Treat this as a best-effort application backstop; Vercel Firewall remains a deployment-layer control.
- HMAC the address and scope with an existing server-only secret before storage. Never store or log the address.
- Enforce fixed-window limits atomically under concurrent requests.
- Limits:
  - family-code lookup: 20 requests per 10 minutes per client
  - child PIN sign-in: 10 requests per 10 minutes per client, in addition to the existing five-failure per-child lockout
  - health endpoint: 60 requests per minute per client
- Return `RATE_LIMITED` through actions and HTTP 429 plus `Retry-After` from `/api/health`.
- The child-auth error must not reveal whether a family code, child or PIN exists.
- Add pruning to the existing maintenance service/route. Expired buckets must not grow without bound.
- Unit-test window math and HMAC behavior; integration-test enforcement, reset after a window, no raw address persistence, and concurrent counting.

### 3. Puzzle attempt backoff

Stop creating one `PuzzleAttempt` row for each wrong answer. Preserve completed attempt rows because they are reward/idempotency history.

Add a household-scoped `PuzzleAttemptThrottle` (or equivalently named) model:

- `familyId`, `childId`, `puzzleId`
- `failedCount`
- `lastFailedAt`
- `nextAllowedAt`
- `updatedAt`
- unique `(childId, puzzleId)` and indexes beginning with `familyId`
- cascade relations

Behavior, inside the existing child-row transaction lock:

- Check `nextAllowedAt` before verifying a new answer.
- First three wrong answers have no delay.
- Further consecutive wrong answers use exponential backoff of 2, 4, 8, 16 and at most 30 seconds.
- If the last failure is at least 15 minutes old, reset the sequence before counting the new failure.
- A wrong answer updates/upserts only the throttle row and returns the existing safe puzzle feedback. Do not store the submitted answer.
- A correct answer creates the existing completed `PuzzleAttempt`, grants rewards exactly once, and deletes the throttle row.
- A blocked attempt throws `RATE_LIMITED` with a child-friendly message and does not verify or write an additional attempt.
- Prune throttle rows inactive for 24 hours in maintenance.
- Migration must be additive and rolling-safe. Existing `FAILED` attempt history may remain; new code stops adding to it.
- Integration tests must prove free attempts, backoff, capped delay, inactivity reset, no failed-row growth, correct completion/reward idempotency, and sibling/family isolation.

### 4. Dependency security

- Add `.github/dependabot.yml` for monthly pnpm and GitHub Actions updates with sensible grouped development updates.
- Add `pnpm audit --prod --audit-level high` to CI.
- The current audit reports vulnerable transitive `cross-spawn` and `effect` packages through Prisma. Resolve them with narrow `pnpm.overrides` to patched compatible versions rather than changing the approved Prisma 7.10.1 trio. Update the lockfile and verify Prisma commands, tests and build still work.
- Document the override reason and advisory IDs near the package-manager configuration or in the security document.

### 5. Server-action actor coverage

Add a unit/static-analysis test over `src/features/**/actions.ts` that requires every exported server action to do one of:

- call `requireParentContext()`;
- call `requireChildContext()`;
- use an explicitly documented safe alternative such as `getChildContext()` for sign-out; or
- appear in a small explicit public-action allowlist with a reason (family lookup, child sign-in, invitation acceptance where authentication is resolved by that flow).

Use the installed TypeScript compiler API rather than fragile regex for function/call discovery. The allowlist is the review surface; an unknown unauthenticated action must fail the test.

### 6. Threat model and docs

Create `docs/development/THREAT_MODEL.md` covering at minimum:

- assets: child data, parent accounts, sessions, PINs, rewards, invitation/reset/verification links, email outbox;
- trust boundaries: browser, Next server, PostgreSQL, Resend, Vercel/Supabase and shared family devices;
- threats and controls: account/child-code enumeration, brute force, cross-family access, CSRF/XSS, session theft, replay/idempotency, reward manipulation, puzzle abuse, data retention, logs/backups, dependency compromise and operational secrets;
- known residual risks and pilot prerequisites.

Update `ARCHITECTURE.md`, `ROADMAP.md`, `docs/NEXT_STEPS.md`, `docs/PHASE_6_SCOPE.md`, `docs/development/SECURITY.md`, `docs/database/DATABASE.md`, and testing documentation as required. Add a new ADR for the rate-limit/backoff persistence decision.

## Migration and rollback

- Generate a committed Prisma migration with `pnpm db:migrate --name phase_6_security_limits`.
- Review generated SQL. Both new tables are additive; do not alter existing attempt rows destructively.
- New indexes and constraints must be family-scoped where applicable.
- Rollback is application rollback plus dropping only the two new tables. CSP/HSTS and CI changes are independently revertible.

## Test plan

Use strict TDD for new behavior: write and run each focused failing test before implementation, then make it pass.

Required final commands:

1. `pnpm audit --prod --audit-level high`
2. `pnpm format:check`
3. `pnpm lint`
4. `pnpm typecheck`
5. `pnpm db:validate`
6. `pnpm test`
7. `pnpm test:integration`
8. `pnpm build`
9. `pnpm test:e2e` because proxy/CSP affect every visible route
10. `pnpm check`

Manually inspect response headers from the running app in development and a production server. Verify pages load without CSP console violations and `/api/health` returns 429 after its limit in an isolated test, not by exhausting the shared dev environment.

## Acceptance criteria

- Every document response has a valid per-request nonce CSP; current parent/child redirects still work.
- Production responses include HSTS and no development-only CSP source.
- Public child-auth and health abuse controls are concurrency-safe and store no raw client identifiers.
- Wrong puzzle answers no longer create unbounded `FAILED` rows; backoff is enforced under the child lock and correct completion remains idempotent.
- Maintenance prunes expired public rate buckets and stale puzzle throttle rows.
- A newly exported server action without actor resolution or explicit allowlisting fails a test.
- Production dependency audit exits zero with Prisma remaining at 7.10.1.
- Threat model, ADR, schema documentation, roadmap and security docs match the implementation.
- All listed verification commands pass.
