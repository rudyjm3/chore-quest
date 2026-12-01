# Email

Parents receive three kinds of mail: **email verification**, **password reset** and **guardian invitations**.
Application code never talks to a mail vendor; it calls `getEmailSender().send(message)` (`src/lib/email`; every `email_outbox` write is in `src/server/services/email-outbox.service.ts`, selection in `email-sender.service.ts`). `src/lib` cannot import `src/server`, so the entry point registers a factory: `src/instrumentation.ts` (Next runs `register` once before the server handles requests) validates the environment and calls `registerEmailSenderFactory(() => createConfiguredEmailSender(prisma))`. `createConfiguredEmailSender(db)` takes its client as an argument and nothing registers on import. Entry points outside Next must register explicitly with their own root client: `prisma/seed-dev.ts` registers with the seed's client, and integration tests call `resetEmailSenderRegistryForTests()` then `registerEmailSenderFactory(() => createConfiguredEmailSender(db))` with the test client. Before registration `getEmailSender()` throws instead of dropping mail, and registering a different factory twice throws (the same factory is a no-op). Mail is plain text and
contains no child data.

| `EMAIL_DRIVER`  | Delivery                              | Needs                         |
| --------------- | ------------------------------------- | ----------------------------- |
| `dev` (default) | None: stored in `email_outbox`        | Nothing                       |
| `resend`        | Resend HTTPS API (ADR 0023), recorded | `EMAIL_API_KEY`, `EMAIL_FROM` |

## The outbox

Every message gets one `email_outbox` row. `dev` writes it as `SENT` at once. With `resend` it starts `PENDING` and ends `SENT` (with
the provider message id) or `FAILED` (with `lastErrorCode`: `timeout`, `network_error`, `provider_rejected` or `invalid_response`).
Nothing is resent automatically.

Rows hold **parent email addresses and short-lived secret links**. They must never be exposed outside the development outbox or
operational database access, including through backups. The maintenance job deletes rows of every status after 7 days. Addresses,
bodies, links, keys and provider responses are never logged.

If the provider accepts a message but the `SENT` update fails, the send still succeeds for the caller, the row stays `PENDING` and
`email.outbox_success_update_failed` is logged with the row id. Reconcile it against the provider dashboard; do not resend it. Any other
old `PENDING` row (for example after a process stopped mid-send) is ambiguous too: check the dashboard before resending.

## The development driver (`EMAIL_DRIVER=dev`)

- Local development: open <http://localhost:3000/dev/outbox> to read the latest 20 messages and click the link. The page returns 404 when
  `NODE_ENV=production`.
- Tests: `latestOutboxMessage(db, to, kind)` in `src/server/services/email-outbox.service.ts` and `extractLink(text)` in `src/lib/email/extract-link.ts` (integration); `tests/e2e/outbox.ts` (e2e).
- Guardian invitations additionally show the invite link **once** to the owner after creation, so a household works even when no mail is
  delivered.
- Verification and reset mail cannot reach a real inbox with this driver. A production start logs `email.dev_driver_in_production` on
  first use.

## What users see when delivery fails

- Guardian invitation: the invitation stays valid and the owner is told the mail was not sent and given the link.
- Verification (sign-up, sign-in) and password reset: Better Auth logs the error and the screen still reports success (ADR 0023). Watch
  for `FAILED` rows.

## Going live with Resend

1. Create the Resend account and verify the sending domain by publishing the SPF and DKIM records it lists. Also publish a DMARC record
   (`_dmarc.<domain>`; start with `p=none` and tighten once reports look clean).
2. Add `EMAIL_API_KEY` (a key limited to sending) and `EMAIL_FROM` (a `no-reply` address on that domain, for example
   `Chore Quests <no-reply@example.com>`) to the deployment secret store. Never commit either key or put it in a `NEXT_PUBLIC_*` name.
3. Set `EMAIL_DRIVER=resend` and keep `REQUIRE_EMAIL_VERIFICATION=true`. The server refuses to start with incomplete values.
4. Smoke test: send a verification, a password reset and a guardian invitation to test parent accounts. Confirm acceptance in the
   provider dashboard and arrival in the inbox, without copying addresses or links into an issue or log.
5. Roll back with `EMAIL_DRIVER=dev`. If the site stays public, also set `REQUIRE_EMAIL_VERIFICATION=false` and treat verification and
   reset as unavailable until delivery is restored.

## Adding another provider

Add `src/lib/email/<provider>-driver.ts` returning a `ProviderEmailSender` that throws `EmailDeliveryError`, extend `EMAIL_DRIVER` and
its validation in `src/lib/env.ts`, wrap it with `createAuditedEmailSender` in `src/server/services/email-sender.service.ts`, and update `.env.example`,
`ENVIRONMENT.md`, the README table and CI.
