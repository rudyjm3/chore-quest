import type { DbClient } from "@/lib/db/prisma";
import { log } from "@/lib/logging";

import { EmailDeliveryError, type EmailSender, type ProviderEmailSender } from "./types";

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
