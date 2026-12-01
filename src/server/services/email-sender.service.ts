import type { DbClient } from "@/lib/db/prisma";
import type { EmailSender } from "@/lib/email";
import { createResendEmailSender } from "@/lib/email/resend-driver";
import { getServerEnv } from "@/lib/env";
import { log } from "@/lib/logging";

import { createAuditedEmailSender, createDevEmailSender } from "./email-outbox.service";

let warned = false;

/**
 * Builds the sender for `EMAIL_DRIVER` (default "dev"). Add providers by extending the switch; an
 * unknown or incomplete configuration fails environment validation instead of dropping mail. Pass
 * the root client, never a transaction (delivery is external I/O). Nothing registers on import.
 */
export function createConfiguredEmailSender(db: DbClient): EmailSender {
  const env = getServerEnv();
  switch (env.EMAIL_DRIVER) {
    case "dev":
      if (env.NODE_ENV === "production" && !warned) {
        warned = true;
        log.warn("email.dev_driver_in_production", {
          note: "Mail is stored in email_outbox and NOT delivered. Configure a real provider.",
        });
      }
      return createDevEmailSender(db);
    case "resend": {
      const { EMAIL_API_KEY: apiKey, EMAIL_FROM: from } = env;
      // Already enforced by the env schema; this narrows the optional types.
      if (!apiKey || !from) throw new Error("Resend email configuration is incomplete");
      return createAuditedEmailSender(db, "resend", createResendEmailSender({ apiKey, from }));
    }
    default: {
      const unsupported: never = env.EMAIL_DRIVER;
      throw new Error(`Unsupported EMAIL_DRIVER "${String(unsupported)}"`);
    }
  }
}
