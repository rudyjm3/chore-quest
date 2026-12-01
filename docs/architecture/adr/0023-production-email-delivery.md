# ADR 0023 — Production email delivery through Resend, audited in `email_outbox`

Status: accepted (Phase 6 slice A). Extends ADR 0008. Spec: `docs/specs/phase-6-email-provider.md`.

## Context

Email verification is on by default and required for the pilot, but the only driver stored mail without delivering it.

## Decision

- **Resend** over `POST https://api.resend.com/emails` with the platform `fetch`: no SDK and no new dependency.
- **Inline delivery.** The hourly cron is too slow for verification mail. One request per message, 10 s timeout, no automatic retry,
  so the caller gets one unambiguous result.
- **`email_outbox` is the audit and retry record** for real providers too. `createAuditedEmailSender` (`src/server/services/email-outbox.service.ts`, `db` first, per the services-only-write boundary) inserts a `PENDING` row, sends,
  then marks it `SENT` or `FAILED`. Rows carry `status`, `driver`, `providerMessageId`, `attemptCount`, `lastAttemptAt`, `sentAt` and
  `lastErrorCode`; the index `(status, createdAt)` is for a later bounded retry query.
- **Idempotency key = outbox row id.** `EmailSender` is unchanged. Vendor drivers implement `ProviderEmailSender`, which also takes the
  key and returns the provider id; only the audited wrapper uses those. `src/lib/email` keeps transport, types, templates and pure helpers; every `email_outbox` write (audited sender, dev capture, pruning) lives in `src/server/services`. Because `src/lib` must not import `src/server`, `getEmailSender()` resolves a factory registered explicitly by the entry point: `src/instrumentation.ts` for the Next server (registers `createConfiguredEmailSender(prisma)`), and the seed and integration tests with their own client. The registry fails closed before registration and rejects conflicting re-registration (see docs/development/EMAIL.md).
- **Sanitized failures only**: `timeout`, `network_error`, `provider_rejected`, `invalid_response` plus the HTTP status. Provider
  response bodies and database error text are never stored, thrown or logged.
- **Configuration is validated at startup** by `src/instrumentation.ts` calling `getServerEnv()`: `EMAIL_DRIVER=resend` requires
  `EMAIL_API_KEY` and a single-line `EMAIL_FROM` mailbox.

## Consequences

- Addresses and short-lived secret links are now stored in production for up to 7 days. Database access and backups must be treated
  accordingly; the only viewer, `/dev/outbox`, stays a 404 in production.
- Failed messages are recorded but not resent. A retry worker must first enforce token expiry, a maximum attempt count and Resend's
  idempotency window.
- `EmailSender.send` promises acceptance. If the provider accepts a message but the `SENT` update fails, `send` therefore resolves:
  reporting a failure would invite an immediate duplicate (each new send gets a new row and idempotency key). The row stays `PENDING`,
  which is ambiguous, and `email.outbox_success_update_failed` is logged with the row id and kind. An operator reconciles it against the
  provider dashboard before any resend. A `PENDING` row can also be left behind by a process that stops mid-send.
- **Better Auth does not surface most delivery failures.** In 1.7.19, sign-up, sign-in and password-reset run the send callbacks
  through `runInBackgroundOrAwait`, which logs and swallows the error, so those screens still report success. Only
  `/send-verification-email` propagates it, and the app does not call that endpoint today. Our callbacks do propagate; changing what the
  screens say would change the auth flows and, for password reset, could reveal whether an account exists. The `FAILED` row and the log
  are the operator's signal. The owner approved retaining this security-safe generic browser response on 2026-12-01; do not expose account
  existence through a delivery-specific password-reset response.
- The migration is safe for rolling deploys: `status` and `driver` keep the defaults `SENT` and `dev`, so a still-running or rolled-back
  previous release (which only captured mail) can keep inserting. Its rows have `attemptCount` 0 and no `lastAttemptAt` or `sentAt`.
- Later cleanup: once no pre-0023 release can run, drop both defaults in a new migration and in `prisma/schema.prisma`, so a writer that
  omits them fails instead of being recorded as sent.
