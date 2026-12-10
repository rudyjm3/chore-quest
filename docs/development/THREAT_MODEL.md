# Threat model

Scope: the pilot deployment of Chore Quests (Next.js on Vercel, PostgreSQL on Supabase, mail through Resend). Written for Phase 6B
(`docs/specs/phase-6-security.md`, ADR 0024). Controls are described in [SECURITY.md](SECURITY.md) and privacy rules in
[PRIVACY.md](PRIVACY.md). Review this document whenever a new public endpoint, data type, vendor or auth flow is added.

Children under 13 are expected users. The design goal is that the worst realistic compromise of a child's side exposes no more
than a display name, an avatar and game/chore activity, and never lets a child (or someone holding a child's device) act as a
parent.

## Assets

| Asset                                    | Where                                                                                        | Why it matters                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Child data                               | `child` (display name, avatar key, optional birth year), activity tables                     | Children's personal data; COPPA/GDPR-K scope                |
| Parent accounts                          | Better Auth `user`/`account` (email, scrypt password hash)                                   | Full control of a household                                 |
| Sessions                                 | Better Auth `session` (parent, 14 days), `child_session` (HMAC of token)                     | Bearer credentials for either side                          |
| Child PINs and family codes              | `child_credential.pinHash` (scrypt), `family.childLoginCode`                                 | Together they are the child sign-in credential              |
| Rewards                                  | `reward_wallet`, `reward_ledger_entry`, `inventory_grant`, redemptions                       | Real-world promises from parents; must not be forgeable     |
| Invitation, reset and verification links | `family_invitation` (SHA-256 of token), Better Auth `verification`, email                    | Account takeover or joining a family as a guardian          |
| Email outbox                             | `email_outbox` (address, subject, body with live link; 7 days)                               | Contains live secret links and parent addresses             |
| Operational secrets                      | `BETTER_AUTH_SECRET`, `CHILD_SESSION_SECRET`, `CRON_SECRET`, `EMAIL_API_KEY`, `DATABASE_URL` | Forge sessions, run maintenance, send mail, read everything |

## Trust boundaries

1. **Browser → Next server.** Everything from the browser is untrusted: form fields, cookies, headers, puzzle answers, ids.
   Server actions are public POST endpoints regardless of which page renders them.
2. **Shared family devices.** A tablet may be used by a parent and several children. A child holding the device must not gain the
   parent's session (hand-over signs the parent out) or a sibling's session (PIN per child).
3. **Next server → PostgreSQL.** The server holds full database credentials; authorization is enforced in application code
   (`requireParentContext`/`requireChildContext`, `familyId` scoping) and integrity partly in the database (FKs, unique keys, CHECKs).
4. **Next server → Resend.** Outbound only, with an API key. Resend processes parent addresses and message bodies (live links).
5. **Platform operators: Vercel and Supabase.** They run the code and hold the data and backups; access is through their consoles
   and the secrets in Vercel/CI. Vercel's edge sets the forwarding headers the rate limiter trusts.
6. **Vercel Cron → `/api/cron/maintenance`.** Authenticated only by the bearer `CRON_SECRET`.

## Threats and controls

| Threat                                     | Controls                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account enumeration (parents)              | Better Auth sign-in/sign-up/reset responses do not reveal whether an address exists; built-in throttles (sign-in 10/min, sign-up 5/min).                                                                                                                                                                                                        |
| Family-code / child enumeration            | Codes are 6 characters from a 32-symbol alphabet (~10⁹ values, CSPRNG). Lookup limited to 20 per 10 minutes per client (ADR 0024). Lookup returns only the family name and children's display names and avatars, and only when the family allows self sign-in. Owners can rotate the code. Errors are identical for unknown and disabled codes. |
| PIN brute force                            | scrypt PIN hashes; per-child lockout after 5 failures for 15 minutes; per-client limit of 10 PIN sign-ins per 10 minutes on top; the same `RATE_LIMITED`/`UNAUTHORIZED` messages whatever was wrong.                                                                                                                                            |
| Cross-family access (IDOR)                 | Every action resolves its actor server-side (enforced by `tests/unit/action-auth-coverage.test.ts`); every query is scoped by `familyId` (and `childId` for children); `requireChildInFamily`, `assertFamilyScope`, `assertPermission`; foreign ids read as not found; integration tests in `family-isolation.test.ts` and per feature.         |
| Child acting as parent                     | Separate session types and cookies; a parent session does not grant child access and vice versa; device hand-over revokes the parent session before the child session starts. `src/proxy.ts` is only an optimistic redirect, never the authorization layer.                                                                                     |
| CSRF                                       | Next.js server actions are POST-only and check the `Origin` against the host; Better Auth validates origins against `BETTER_AUTH_URL`; cookies are `SameSite=Lax`, `httpOnly`, `Secure` in production; CSP `form-action 'self'`.                                                                                                                |
| XSS                                        | React escaping; no `dangerouslySetInnerHTML` for user content; nonce-based CSP with `'strict-dynamic'` (no inline or third-party script without the per-request nonce), `object-src 'none'`, `base-uri 'self'`; Zod validation of all input.                                                                                                    |
| Clickjacking                               | `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'`.                                                                                                                                                                                                                                                                                       |
| Session theft                              | `httpOnly` cookies (no script access); HSTS in production and `upgrade-insecure-requests`; child tokens are 256-bit random and stored only as HMAC; sessions revoked on PIN reset, child archive, password reset and sign-out; parent session reads bypass the cookie cache so revocation is immediate.                                         |
| Replay / double submit                     | Idempotency keys (`sourceKey`) on every credit, debit and grant; unique constraints; child-row locks in transactions touching wallets, inventory and progress; single-use invitation tokens (row lock on accept).                                                                                                                               |
| Reward manipulation                        | The browser never decides outcomes: approvals, puzzle verification, prices and gates are server-side; balances change only through `postLedgerEntry`, inventory only through `grantItem`; CHECK constraints against negative stock/points; audit log for approvals and adjustments.                                                             |
| Puzzle abuse (answer guessing, row growth) | Answers verified server-side and never sent to the browser (ADR 0015). Backoff after three wrong answers, doubling to 30 seconds, enforced under the child-row lock. Wrong answers update one throttle row; no answer is stored. Correct completion is recorded once.                                                                           |
| Endpoint flooding / resource exhaustion    | Per-client database rate limits on the public child sign-in steps and `/api/health` (ADR 0024); Better Auth throttles on parent auth; bounded queries and paginated history; maintenance prunes buckets, throttles, outbox and notifications in bounded batches. Vercel Firewall is the deployment-layer control.                               |
| Data retention                             | Email outbox 7 days; read notifications 90 days, unread 180; rate-limit buckets until their window ends; puzzle throttles 24 hours idle; family deletion cascades all household data. Retention for activity history is not yet automated (PRIVACY.md).                                                                                         |
| Logs and backups                           | Structured logger never logs tokens, PINs, family codes, emails, puzzle answers, IP addresses or child content; rate-limit rows hold only HMACs. Backups (Supabase) contain everything in the database, including outbox links for up to 7 days: restrict backup access like production access.                                                 |
| Dependency compromise                      | Lockfile committed; `pnpm install --frozen-lockfile` in CI; `pnpm audit --prod --audit-level high` gates CI; Dependabot monthly updates; pinned Prisma/Better Auth versions; narrow documented overrides for vulnerable transitive packages; only listed packages may run install scripts (`onlyBuiltDependencies`).                            |
| Operational secrets                        | Secrets only in environment variables validated by `src/lib/env.ts`; nothing secret in `NEXT_PUBLIC_*`; `.env` git-ignored; cron route fails closed without `CRON_SECRET` and compares in constant time; production database never touched from developer machines.                                                                             |

## Known residual risks

- **Shared-address false positives.** Rate limits are per client address: a school or a busy household Wi-Fi shares one budget,
  and requests without a usable forwarding header share one `unknown` bucket. Pilot scale makes this unlikely to matter.
- **Distributed enumeration.** Many addresses can still probe family codes slowly. A found code reveals a family name and
  children's display names and avatars. Mitigations: owners can rotate the code or turn self sign-in off; Vercel Firewall rules.
- **Lockout as a nuisance.** Anyone who knows a family code can trigger a child's 15-minute PIN lockout. The parent can still
  start a session from their own device.
- **Forwarding-header trust.** Outside Vercel, `x-forwarded-for` is client-controlled unless a proxy overwrites it.
- **`style-src-attr 'unsafe-inline'`.** Inline style attributes are allowed (needed by existing components). They cannot run
  script, but CSS injection through an attribute would not be blocked by CSP.
- **Dynamic rendering everywhere.** The nonce CSP needs per-request rendering: no static caching of pages, slightly higher server
  cost.
- **Existing `FAILED` puzzle attempt rows** (with the answers that were submitted) remain until a separate cleanup.
- **No parent 2FA, no session device list, no penetration test yet.** Two moderate `minimatch` advisories remain in transitive
  dependencies below the CI threshold.
- **Legal review pending** (COPPA, GDPR-K, vendor DPAs): see PRIVACY.md.

## Pilot prerequisites

Before pilot families use a production deployment:

1. Production environment configured: all secrets set and distinct per environment, `EMAIL_DRIVER=resend` verified end to end
   (EMAIL.md), `REQUIRE_EMAIL_VERIFICATION=true`, `CRON_SECRET` set and the cron schedule active.
2. Vercel Firewall (or equivalent) rate rules for `/child/sign-in` POSTs and `/api/health`, and attack-challenge mode understood.
3. Supabase: backups enabled, access restricted to named operators, region and DPA recorded; Vercel and Resend DPAs recorded.
4. Response headers checked on the production URL: nonce CSP, HSTS, no CSP violations in the browser console.
5. Privacy notice and parental-consent approach approved (PRIVACY.md), including the Resend processor.
6. An incident contact and a secret-rotation runbook (which secrets invalidate which sessions; SECURITY.md).
7. A penetration test or structured external review scheduled before the pilot widens beyond invited families.
