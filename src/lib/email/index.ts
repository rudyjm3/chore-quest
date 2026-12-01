import { prisma } from "@/lib/db/prisma";
import { getServerEnv } from "@/lib/env";
import { log } from "@/lib/logging";

import { createAuditedEmailSender } from "./audited-sender";
import { createDevEmailSender } from "./dev-driver";
import { createResendEmailSender } from "./resend-driver";
import type { EmailSender } from "./types";

export type { EmailKind, EmailMessage, EmailSender } from "./types";

let cached: EmailSender | undefined;
let warned = false;

/**
 * The configured sender (`EMAIL_DRIVER`, default "dev"). Add providers by extending the switch;
 * an unknown or incomplete configuration fails environment validation instead of dropping mail.
 */
export function getEmailSender(): EmailSender {
  if (cached) return cached;
  const env = getServerEnv();
  switch (env.EMAIL_DRIVER) {
    case "dev":
      if (env.NODE_ENV === "production" && !warned) {
        warned = true;
        log.warn("email.dev_driver_in_production", {
          note: "Mail is stored in email_outbox and NOT delivered. Configure a real provider.",
        });
      }
      cached = createDevEmailSender(prisma);
      return cached;
    case "resend": {
      const { EMAIL_API_KEY: apiKey, EMAIL_FROM: from } = env;
      // Already enforced by the env schema; this narrows the optional types.
      if (!apiKey || !from) throw new Error("Resend email configuration is incomplete");
      cached = createAuditedEmailSender(
        prisma,
        "resend",
        createResendEmailSender({ apiKey, from }),
      );
      return cached;
    }
    default: {
      const unsupported: never = env.EMAIL_DRIVER;
      throw new Error(`Unsupported EMAIL_DRIVER "${String(unsupported)}"`);
    }
  }
}
