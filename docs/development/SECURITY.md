# Security

## Implemented in the foundation

| Area                   | Control                                                                                                                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Parent auth            | Better Auth email+password, min 10 chars, 14-day sessions refreshed daily, httpOnly cookies, built-in rate limits (sign-in 10/min, sign-up 5/min)                                            |
| Child auth             | Family code + scrypt-hashed PIN, 5-attempt lockout (15 min), opaque 256-bit tokens stored as HMAC, separate cookie, revocation on archive; device hand-over revokes the parent session first |
| Route gating           | `src/proxy.ts` cookie presence check (fast path) + layout and action-level context resolution (authoritative)                                                                                |
| Authorization          | `ParentContext` vs `ChildContext` types; `assertFamilyScope`, `assertPermission` (OWNER/GUARDIAN), `requireChildInFamily`; every query filtered by `familyId`                                |
| Cross-family isolation | Integration tests prove a parent cannot approve/assign/adjust/start sessions for another family's child, and that foreign records read as not found                                          |
| Input validation       | Zod at every action/route boundary (`parseOrThrow`); JSON config validated on load                                                                                                           |
| Integrity              | DB uniqueness, CHECK constraints, row locks, idempotency keys for all credits/grants                                                                                                         |
| Audit                  | `audit_log` rows for family/child/task/goal creation, approvals (incl. automatic), reward adjustments, redemptions, PIN changes, child sessions                                              |
| Secrets                | Server-only env validated by `src/lib/env.ts`; nothing secret in `NEXT_PUBLIC_*`; `.env` git-ignored                                                                                         |
| Headers                | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; nonce CSP and production HSTS since Phase 6B (below)                                             |
| Error handling         | `runAction` never leaks internal errors to clients                                                                                                                                           |
| Dependencies           | Pinned Prisma/Better Auth versions; lockfile committed; `pnpm install --frozen-lockfile` in CI                                                                                               |

## Phase 2 additions

- **Cron route** `/api/cron/maintenance`: constant-time Bearer check against `CRON_SECRET`; fails closed (503) when unset. It is not covered by
  `proxy.ts`, so the secret is the only gate. It accepts no input.
- **Guardian invitations**: 256-bit random token, only its SHA-256 stored; single use (row lock on accept); 7-day expiry; bound to the invited
  email; OWNER only; at most 10 open invites; unknown/used/expired tokens are indistinguishable; audit entries never contain the address.
- **Email verification / reset**: Better Auth tokens (reset link valid 1 h, verification 24 h), sessions revoked on password reset, auth endpoints
  rate limited. The reset request never reveals whether an address exists. Mail links are never logged.
- **Post-auth redirects** only accept same-site relative paths (`safeNext`).
- **PIN reset** revokes all of the child's sessions. **Family code rotation** (OWNER) invalidates the old code immediately.
- **Email outbox** holds parent addresses and live links for up to 7 days, with both drivers (ADR 0023): database access and
  backups must be restricted accordingly. In production `/dev/outbox` returns 404, and the `dev` driver logs a warning (mail is not
  delivered). `EMAIL_API_KEY` is server-only; provider responses are never stored or logged.

## Phase 6B: security hardening (ADR 0024)

Threats, trust boundaries and residual risks are written up in [THREAT_MODEL.md](THREAT_MODEL.md).

- **Content Security Policy.** `src/proxy.ts` generates a fresh 128-bit nonce for every document request and builds the policy with
  `src/lib/security/csp.ts`. The same policy goes on the forwarded request (Next.js reads the nonce from it and nonces its framework
  scripts) and on the response, including the optimistic `/parent` and `/child` redirects. Client-supplied `x-nonce`/CSP request
  headers are overwritten. The root layout awaits `connection()` so every route renders per request (a static page cannot carry a
  per-request nonce). The proxy matcher covers document routes and skips `/api`, `_next/static`, `_next/image`, `favicon.ico` and
  prefetches. Policy:

  ```text
  default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'sha256-…' 'sha256-…';
  style-src-attr 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; media-src 'self';
  object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
  ```

  `style-src-attr 'unsafe-inline'` is required because a few components set dynamic `style` attributes (progress widths, map
  positions); it does not allow inline `<style>` elements or any script. Two runtime-injected stylesheets need more than the nonce:
  - **Toasts (`sonner`).** It appends an empty `<style>` and then its CSS at import time, with no nonce option. The two `sha256-`
    sources (`SONNER_STYLE_HASHES` in `csp.ts`) allow exactly the empty string and that CSS. `tests/unit/csp.test.ts` recomputes
    the hash from the installed package, so a sonner upgrade that changes its CSS fails the tests rather than silently unstyling
    toasts.
  - **Dialog scroll lock (Radix → `react-remove-scroll` → `react-style-singleton`).** Its CSS is computed (scrollbar gap), so it
    cannot be hashed. That stack takes a nonce from `get-nonce`; `src/components/shared/csp-nonce-bridge.tsx` (in the root
    layout) calls `setNonce` with the nonce of a script Next.js nonced in the current document (`script.nonce`), not a prop,
    because a server re-render would carry a newer request's nonce. `get-nonce` 1.0.1 was already installed through Radix; it
    is declared directly at that exact version only so the app may import it under pnpm's strict layout.

  Development follows the Next.js 16 CSP guide: `'unsafe-eval'` in `script-src` (React's error-stack reconstruction),
  `style-src 'self' 'unsafe-inline'` with no nonce or hash (the dev runtime injects un-nonced styles, and a nonce or hash would
  make browsers ignore `'unsafe-inline'`), and no `upgrade-insecure-requests` (local http). Scripts stay nonce-only in
  development. Verified with the browser: no CSP console violations on the public, parent and child pages or with a dialog open,
  in both `next start` and `next dev`.

- **HSTS.** `next.config.ts` adds `Strict-Transport-Security: max-age=31536000; includeSubDomains` to production responses only.
  The existing headers are unchanged.
- **Public endpoint rate limits.** Database-backed fixed windows (`rate_limit_bucket`, `rate-limit.service.ts`), counted with a
  single `INSERT … ON CONFLICT DO UPDATE … RETURNING`, so concurrent requests are counted exactly:

  | Endpoint                    | Limit per client  | Over the limit                                                       |
  | --------------------------- | ----------------- | -------------------------------------------------------------------- |
  | Family-code lookup (action) | 20 per 10 minutes | `RATE_LIMITED`, same message whatever was typed                      |
  | Child PIN sign-in (action)  | 10 per 10 minutes | `RATE_LIMITED`; the per-child 5-failure lockout still applies on top |
  | `GET /api/health`           | 60 per minute     | HTTP 429 with `Retry-After`; the database probe is skipped           |

  The client address comes from one server-only helper (`src/lib/security/client-address.ts`: `x-vercel-forwarded-for`, then
  `x-real-ip`, then the first `x-forwarded-for` hop; otherwise one shared `unknown` bucket). Only
  `HMAC-SHA256(BETTER_AUTH_SECRET, scope + address)` is stored; the address is never stored or logged. The limit is checked before
  any input is parsed, and the message never reveals whether a family code, child or PIN exists. This is a best-effort application
  backstop: Vercel Firewall remains the deployment-layer control. Expired buckets are pruned by the maintenance job in bounded
  batches.

- **Puzzle backoff.** Wrong answers no longer create `FAILED` `puzzle_attempt` rows. Under the child-row lock, the
  `puzzle_attempt_throttle` row is checked before an answer is verified: three wrong answers are free, then the wait doubles
  (2, 4, 8, 16, capped at 30 seconds); a wrong answer 15 minutes after the previous one starts over. A blocked submission throws
  `RATE_LIMITED` with a child-friendly message and verifies nothing. Submitted answers are not stored, right or wrong. Rows idle
  for 24 hours are pruned.
- **Server-action actor coverage.** `tests/unit/action-auth-coverage.test.ts` parses every `src/features/**/*actions.ts` with the
  TypeScript compiler API. Each exported action must call `requireParentContext()` or `requireChildContext()`, or be in the test's
  small exception list with a reason and a required call (`getChildContext` for sign-out, `getParentContext` for onboarding,
  `getParentSession` for accepting an invitation, `enforceRateLimit` for the two public child sign-in steps). An unknown
  unauthenticated action, or a re-export, fails the test.
- **Dependency security.** CI runs `pnpm audit --prod --audit-level high` after install. `.github/dependabot.yml` opens monthly
  grouped update PRs for npm (pnpm lockfile) and GitHub Actions, and ignores Prisma major versions (AGENTS.md pins Prisma 7).

### Dependency overrides

`package.json` → `pnpm.overrides` patches two vulnerable transitive packages without moving the approved Prisma 7.10.1 trio:

| Override                               | Reached through                                                                                     | Advisories                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `cross-spawn@>=7.0.0 <7.1.1` → `7.1.2` | `prisma > @prisma/dev > foreground-child`, `shadcn > @dotenvx/dotenvx > execa`, and dev-only eslint | GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f |
| `@prisma/config>effect` → `3.22.6`     | `prisma > @prisma/config` (pins `effect` 3.20.0)                                                    | GHSA-7589-6fvf-x4pw                                           |

Both stay on the same major version. The `cross-spawn` selector rewrites only the vulnerable range; the `effect` override is scoped
to its one parent. Remove an override once Prisma (or the other parent) ships the patched version. Two moderate `minimatch`
advisories remain below the CI threshold.

## Deferred (tracked in ROADMAP.md)

- Going live with the email provider (account, DNS and smoke test; see EMAIL.md), 2FA for parents.
- Vercel Firewall rules for the public endpoints (the application limits above are a backstop).
- Session device listing / "sign out everywhere" for parents.
- Penetration test before a wider pilot; the pilot prerequisites are listed in THREAT_MODEL.md.

## Operational rules

- Never run migrations, resets or seeds against production from a developer machine.
- Rotate `BETTER_AUTH_SECRET` and `CHILD_SESSION_SECRET` only with a session-invalidation plan. Rotating `BETTER_AUTH_SECRET`
  also resets the public rate-limit counters (their keys are HMACs under it), which is harmless.
- Database credentials and Supabase service-role keys live only in Vercel/CI secrets.

## Session revocation (Phase 3)

Parent session reads (`getParentSession`) bypass Better Auth's signed cookie cache (`disableCookieCache`), so "sign out everywhere" and
password-reset revocations apply on the very next request instead of after the cache lifetime. `src/proxy.ts` still only checks that a
session cookie exists; authorization is enforced by `requireParentContext()` in layouts, actions and route handlers.
