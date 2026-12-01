# Phase 6 slice A — production email provider

Status: **approved by the owner on 2026-12-01 for local implementation**.

## Goal

Add a production email driver so parent email verification, password reset and guardian invitations can reach real inboxes without changing their existing application flows.

Provider: **Resend**, called through its HTTPS API with the platform `fetch`; no new npm dependency.

## Why this is first

Email verification is enabled by default and is required for the pilot. With the current `dev` driver, messages are captured in `email_outbox` but never delivered, so a production deployment cannot safely require verification or password reset.

## Non-goals

- HTML email or a template redesign.
- Marketing, notification or child-directed email.
- SMTP support or a generic multi-provider framework.
- Provider webhooks, bounce processing or analytics.
- A retry worker or admin retry UI in this slice. The outbox will retain the state needed for a later bounded retry path.
- Creating the Resend account, editing DNS or storing a real API key in the repository.

## Current behavior to preserve

- Application code depends on `EmailSender`, not a vendor SDK.
- Messages remain plain text and contain no child data.
- Recipient addresses, message bodies and action links are never logged.
- Verification and password-reset callbacks propagate delivery failure to Better Auth. Better Auth may deliberately return a generic success response to the browser so an attacker cannot discover whether an account exists; operators use the `FAILED` outbox row and sanitized log event to detect delivery problems.
- Guardian invitation creation survives delivery failure, returns `emailSent: false` and still exposes the one-time manual invitation URL to the owner.
- `EMAIL_DRIVER=dev` remains the local/test default and `/dev/outbox` remains development-only.

## Proposed design

### Provider request

Create `src/lib/email/resend-driver.ts` with a named export:

```ts
createResendEmailSender(config): EmailSender
```

The config contains:

- `apiKey`
- `from`
- injectable `fetch` for tests
- request timeout, default 10 seconds
- optional idempotency-key factory supplied by the audited wrapper

For each message, send one `POST https://api.resend.com/emails` request containing only:

- `from`
- `to`
- `subject`
- `text`

Use `Authorization: Bearer …`, JSON content type and a stable idempotency key derived from the outbox row id. Never include the API key, address, subject, body, action URL or raw provider response in logs or thrown errors.

Treat only a successful HTTP response containing a provider message id as accepted. Map all other outcomes to a small internal error code:

- `timeout`
- `network_error`
- `provider_rejected`
- `invalid_response`

The thrown error may include the HTTP status and internal code, but not the response body because it may echo message data.

### Audited delivery

The current comment that real providers never write to `email_outbox` will be removed. Production delivery must leave an audit/retry record.

Add a small wrapper in `src/server/services/email-outbox.service.ts` (services own database writes; `db` first):

```ts
createAuditedEmailSender(db, driverName, inner): EmailSender
```

For each send:

1. Insert one `PENDING` outbox row with the normalized address, kind, subject and text body.
2. Use that row id as the provider idempotency key.
3. Attempt delivery inline.
4. On acceptance, update the row to `SENT`, increment `attemptCount`, record `lastAttemptAt`, `sentAt` and the provider message id.
5. On failure, update it to `FAILED`, increment `attemptCount`, record `lastAttemptAt` and only the sanitized internal error code, then rethrow.

No `Promise.all` calls may run against a transaction client. Delivery is external I/O and must not occur inside a database transaction.

The slice records failed messages but does not automatically resend them. A later retry worker must enforce token expiry, a maximum attempt count and the provider's idempotency window before reusing these rows.

### Development driver

Keep `createDevEmailSender(db)` as the local/test capture path. It inserts a `SENT` row with:

- `driver = "dev"`
- `attemptCount = 1`
- `lastAttemptAt` and `sentAt` set to the insertion time
- no provider message id

It must continue to expose `latestOutboxMessage` and `pruneOutbox` (from `src/server/services/email-outbox.service.ts`) and the pure `extractLink` (`src/lib/email/extract-link.ts`) for tests and local development.

### Environment validation

Extend `src/lib/env.ts`:

- `EMAIL_DRIVER`: `"dev" | "resend"`, default `"dev"`
- `EMAIL_API_KEY`: optional server-only string
- `EMAIL_FROM`: optional server-only sender string

Use schema-level conditional validation:

- `EMAIL_DRIVER=resend` requires non-empty `EMAIL_API_KEY` and `EMAIL_FROM`.
- `EMAIL_FROM` rejects CR/LF characters and must contain a valid mailbox address; allow either `address@example.com` or `Display Name <address@example.com>`.
- `EMAIL_DRIVER=dev` does not require provider values.

`getEmailSender()` must use validated `getServerEnv()` values rather than reading the three email variables independently from `process.env`.

Production with `EMAIL_DRIVER=dev` must continue to emit one warning. Production with `EMAIL_DRIVER=resend` and missing/invalid configuration must fail fast at startup.

### Database change

Add an ADR and migration for the custom `EmailOutbox` table.

Add an enum or equivalent constrained status with:

- `PENDING`
- `SENT`
- `FAILED`

Add fields:

- `status`
- `driver`
- `providerMessageId String?`
- `attemptCount Int @default(0)`
- `lastAttemptAt DateTime?`
- `sentAt DateTime?`
- `lastErrorCode String?`

Add an index beginning with `status`, followed by `createdAt`, for a future bounded retry query.

Migration backfill for existing development rows:

- status `SENT`
- driver `dev`
- attempt count `1`
- `lastAttemptAt = createdAt`
- `sentAt = createdAt`

For rolling deploys, `status` and `driver` keep the database defaults `SENT` and `dev` so the previous release can still insert rows. A later migration drops them once no such release remains.

Keep the existing address, subject and body columns so local links remain readable and a future retry can reconstruct a message. Continue pruning rows after seven days. Document that these rows contain parent email addresses and short-lived secret links and therefore must never be exposed outside the development outbox or operational database access.

## Files expected to change

### New

- `docs/architecture/adr/0023-production-email-delivery.md`
- `src/lib/email/resend-driver.ts`
- `src/server/services/email-outbox.service.ts` (audited sender, dev capture, `latestOutboxMessage`, `pruneOutbox`)
- `src/server/services/email-sender.service.ts` (`createConfiguredEmailSender(db)` driver selection; registration is explicit in `src/instrumentation.ts`, the seed and tests)
- `src/lib/email/extract-link.ts`
- unit tests for both sender layers
- one Prisma migration generated through `pnpm db:migrate --name production_email_delivery`

### Existing

- `prisma/schema.prisma`
- `src/lib/email/index.ts` (factory registry only)
- `src/lib/email/dev-driver.ts` (removed: moved to the outbox service)
- `src/lib/env.ts`
- `.env.example`
- `.github/workflows/ci.yml`
- `docs/development/EMAIL.md`
- `docs/development/ENVIRONMENT.md`
- `docs/database/DATABASE.md`
- `README.md`
- relevant integration tests for outbox state and invitation failure
- `ROADMAP.md`, `docs/NEXT_STEPS.md` and `docs/PHASE_6_SCOPE.md` after completion

No application route or component should need provider-specific code.

## Security and privacy requirements

- `EMAIL_API_KEY` is server-only and never uses a `NEXT_PUBLIC_` name.
- Never log recipient addresses, sender addresses, subjects, message bodies, action links, API keys or raw provider responses.
- Do not send child names, chore data, family codes, PINs or other child data.
- Reject header-injection characters in `EMAIL_FROM`.
- Bound the request with a timeout and abort it cleanly.
- Do not retry automatically inside one request; callers need an unambiguous success/failure result.
- Use a stable idempotency key for a single outbox row so an ambiguous network response does not cause an immediate duplicate send.
- Store only a sanitized failure code. Provider diagnostic bodies belong neither in the database nor logs.
- The production database's existing access controls and backups must account for the outbox's parent addresses and short-lived links.

## Failure behavior and edge cases

| Case                                                  | Required behavior                                                                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Provider accepts message                              | Mark outbox `SENT`; caller resolves                                                                                                                           |
| Provider returns non-success                          | Mark `FAILED`; throw sanitized error                                                                                                                          |
| Response lacks message id                             | Mark `FAILED` as `invalid_response`; throw                                                                                                                    |
| Request times out                                     | Abort; mark `FAILED` as `timeout`; throw                                                                                                                      |
| Network fails before response                         | Mark `FAILED` as `network_error`; throw                                                                                                                       |
| Outbox insert fails                                   | Do not call provider; throw                                                                                                                                   |
| Outbox success update fails after provider acceptance | Caller resolves (the provider accepted); leave the row `PENDING` and log only row id/kind plus a fixed event name for operator reconciliation; do not resend  |
| Guardian invite delivery fails                        | Invitation remains valid; action reports `emailSent: false`                                                                                                   |
| Verification/reset delivery fails                     | Record `FAILED` and throw from the callback. Keep Better Auth's generic browser success response where it suppresses the error to prevent account enumeration |
| `EMAIL_DRIVER=dev`                                    | Existing capture behavior continues                                                                                                                           |
| Unknown driver                                        | Environment validation fails before sender creation                                                                                                           |

## Test plan

### Unit

- Resend sender sends the expected URL, method, safe headers and JSON fields.
- Authorization and request body are inspected only in the mock; tests never print them.
- Accepted response resolves and exposes its provider id only to the audited wrapper.
- Rejected response, malformed JSON, missing id, network failure and timeout throw the expected sanitized code.
- Header injection in `EMAIL_FROM` is rejected by environment validation.
- Conditional env validation covers valid `dev`, valid `resend`, missing API key and missing sender.
- Audited wrapper records `PENDING → SENT` and `PENDING → FAILED`, increments attempts and never stores a raw provider body.
- Provider is not called if the initial outbox insert fails.

### Integration

- Migration backfill produces valid sent development rows.
- Development sender still supports `latestOutboxMessage` and the development outbox page.
- Guardian invitation success and failure preserve current behavior while recording the correct status.
- Verification and reset flows still create readable development links with `EMAIL_DRIVER=dev`.
- Outbox pruning removes sent and failed rows older than seven days.

### Quality gates

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm db:validate`
- `pnpm test`
- `pnpm test:integration`
- `pnpm build`

A manual provider smoke test is separate and requires the owner's sandbox API key and verified sending domain.

## Rollout

1. Merge with production still configured as `EMAIL_DRIVER=dev`.
2. Owner creates the provider account and verifies the sending domain's SPF, DKIM and DMARC records.
3. Add `EMAIL_API_KEY` and `EMAIL_FROM` to the deployment secret store.
4. Set `EMAIL_DRIVER=resend` and keep `REQUIRE_EMAIL_VERIFICATION=true`.
5. Send verification, password-reset and guardian-invitation messages to test parent accounts.
6. Confirm acceptance in the provider dashboard and delivery in the target inboxes without copying addresses or links into an issue or log.
7. Roll back by restoring `EMAIL_DRIVER=dev`; if the site remains publicly accessible, also set `REQUIRE_EMAIL_VERIFICATION=false` and clearly treat verification/reset as unavailable until delivery is restored.

## Acceptance criteria

- All three existing parent email types are accepted by Resend through the `EmailSender` abstraction.
- No provider SDK dependency is added.
- Production configuration fails fast when Resend credentials are incomplete.
- Every attempted production message leaves one outbox row with an accurate final state and no raw provider error.
- Existing development outbox and invitation fallback behavior remain functional.
- No email PII, secret links or API credentials appear in logs or client bundles.
- Database migration and required documentation are complete.
- Automated tests cover accepted, rejected, malformed, network and timeout outcomes.
- Repository quality gates pass, or an external prerequisite is reported precisely.

## Recorded owner decisions

1. Start Phase 6 with slice A.
2. Use Resend.
3. Use a `no-reply` sender. The final domain will be supplied before deployment; the owner can edit its DNS records.
4. Retain the parent recipient address and short-lived action-link body for up to seven days as the audit/future-retry record.
5. Build and test locally first. Docker Desktop is installed on the owner's laptop and may provide PostgreSQL for integration tests. Provider-account creation, DNS verification and a live smoke test remain deployment tasks.
6. Keep Better Auth's security-safe generic success response when sign-up or password-reset delivery fails. Operators detect failures from the outbox and logs; do not add a browser response that reveals whether an account exists.
