import type { DbClient } from "@/lib/db/prisma";
import {
  EmailDeliveryError,
  type EmailMessage,
  type EmailSender,
  type ProviderEmailSender,
} from "@/lib/email/types";
import { log } from "@/lib/logging";

/**
 * Every `email_outbox` write lives here (AGENTS.md: only services write to the database). Provider
 * transport, message types and templates stay in `src/lib/email`.
 */

/**
 * Records every attempted message in `email_outbox` around a provider driver (ADR 0023). The row id
 * is the provider idempotency key. Pass the root client, never a transaction: delivery is external
 * I/O. Database errors are replaced because Prisma errors can echo the address and body.
 */
export function createAuditedEmailSender(
  db: DbClient,
  driverName: string,
  inner: ProviderEmailSender,
): EmailSender {
  return {
    async send(message) {
      let id: string;
      try {
        const row = await db.emailOutbox.create({
          data: {
            kind: message.kind,
            toAddress: message.to.toLowerCase(),
            subject: message.subject,
            textBody: message.text,
            status: "PENDING",
            driver: driverName,
          },
          select: { id: true },
        });
        id = row.id;
      } catch {
        throw new Error("Email outbox insert failed");
      }
      const context = { outboxId: id, kind: message.kind };

      let providerMessageId: string;
      try {
        ({ providerMessageId } = await inner.send(message, { idempotencyKey: id }));
      } catch (error) {
        const failure =
          error instanceof EmailDeliveryError ? error : new EmailDeliveryError("network_error");
        try {
          await db.emailOutbox.update({
            where: { id },
            data: {
              status: "FAILED",
              attemptCount: { increment: 1 },
              lastAttemptAt: new Date(),
              lastErrorCode: failure.code,
            },
          });
        } catch {
          log.error("email.outbox_failure_update_failed", context);
        }
        throw failure;
      }

      try {
        const now = new Date();
        await db.emailOutbox.update({
          where: { id },
          data: {
            status: "SENT",
            attemptCount: { increment: 1 },
            lastAttemptAt: now,
            sentAt: now,
            providerMessageId,
          },
        });
      } catch {
        // `send` promises acceptance, which happened: throwing would invite an immediate duplicate.
        // The row stays PENDING (ambiguous) for an operator to reconcile by row id.
        log.error("email.outbox_success_update_failed", context);
      }
    },
  };
}

/**
 * Development/test driver: nothing leaves the machine. Each message is stored in `email_outbox`
 * (so tests and local developers can open the link) and only the message kind is logged: the
 * address and the link are secrets/PII and must never reach the logs.
 */
export function createDevEmailSender(db: DbClient): EmailSender {
  return {
    async send(message: EmailMessage) {
      const now = new Date();
      await db.emailOutbox.create({
        data: {
          kind: message.kind,
          toAddress: message.to.toLowerCase(),
          subject: message.subject,
          textBody: message.text,
          status: "SENT",
          driver: "dev",
          attemptCount: 1,
          lastAttemptAt: now,
          sentAt: now,
        },
      });
      log.info("email.captured", { kind: message.kind });
    },
  };
}

/** Latest captured message for an address (tests and the dev outbox page). */
export async function latestOutboxMessage(db: DbClient, to: string, kind?: EmailMessage["kind"]) {
  return db.emailOutbox.findFirst({
    where: { toAddress: to.toLowerCase(), ...(kind ? { kind } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

/** Delete outbox rows of every status older than `days` (called by the maintenance job). */
export async function pruneOutbox(db: DbClient, days = 7, now = new Date()) {
  const result = await db.emailOutbox.deleteMany({
    where: { createdAt: { lt: new Date(now.getTime() - days * 86_400_000) } },
  });
  return result.count;
}
