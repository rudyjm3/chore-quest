/**
 * Outgoing email abstraction. Application code depends only on `EmailSender`, never on a vendor.
 * A real provider implements `ProviderEmailSender` in a new file, is wrapped by
 * `createAuditedEmailSender` and registered in `./index.ts` under a new `EMAIL_DRIVER` value, with
 * its secrets in `src/lib/env.ts`. See docs/development/EMAIL.md.
 */
export type EmailKind = "verify-email" | "reset-password" | "guardian-invite";

export interface EmailMessage {
  kind: EmailKind;
  to: string;
  subject: string;
  /** Plain-text body. Contains the action link; never log it. */
  text: string;
}

export interface EmailSender {
  /** Resolve once the message is accepted for delivery; throw if it was not. */
  send(message: EmailMessage): Promise<void>;
}

/**
 * A vendor driver. Reports the provider's id and accepts an idempotency key, so it is deliberately
 * not an `EmailSender`: wrap it with `createAuditedEmailSender` to get one.
 */
export interface ProviderEmailSender {
  send(
    message: EmailMessage,
    options?: { idempotencyKey: string },
  ): Promise<{ providerMessageId: string }>;
}

export type EmailErrorCode = "timeout" | "network_error" | "provider_rejected" | "invalid_response";

/** Sanitized delivery failure: only a fixed code and HTTP status, so it is safe to log. */
export class EmailDeliveryError extends Error {
  constructor(
    readonly code: EmailErrorCode,
    readonly status?: number,
  ) {
    super(`Email delivery failed: ${code}${status ? ` (HTTP ${status})` : ""}`);
    this.name = "EmailDeliveryError";
  }
}
