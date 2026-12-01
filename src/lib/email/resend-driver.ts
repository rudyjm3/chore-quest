import { EmailDeliveryError, type ProviderEmailSender } from "./types";

const RESEND_URL = "https://api.resend.com/emails";

export interface ResendConfig {
  apiKey: string;
  from: string;
  /** Injectable for tests; defaults to the platform `fetch`. */
  fetch?: typeof fetch;
  timeoutMs?: number;
}

/**
 * Resend over its HTTPS API (ADR 0023). One request per message, no automatic retry. Errors never
 * carry the key, addresses, content or the provider's response body (it may echo message data).
 */
export function createResendEmailSender(config: ResendConfig): ProviderEmailSender {
  const request = config.fetch ?? fetch;
  const timeoutMs = config.timeoutMs ?? 10_000;
  return {
    async send(message, options) {
      const controller = new AbortController();
      // Covers the whole exchange, including reading the response body.
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let status: number | undefined;
      try {
        const response = await request(RESEND_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
            ...(options ? { "Idempotency-Key": options.idempotencyKey } : {}),
          },
          body: JSON.stringify({
            from: config.from,
            to: message.to,
            subject: message.subject,
            text: message.text,
          }),
          signal: controller.signal,
        });
        status = response.status;
        if (!response.ok) throw new EmailDeliveryError("provider_rejected", status);
        const body: unknown = await response.json();
        const id = typeof body === "object" && body !== null && "id" in body ? body.id : null;
        if (typeof id !== "string" || !id) {
          throw new EmailDeliveryError("invalid_response", status);
        }
        return { providerMessageId: id };
      } catch (error) {
        if (error instanceof EmailDeliveryError) throw error;
        if (controller.signal.aborted) throw new EmailDeliveryError("timeout", status);
        // A response arrived but its body was unreadable; otherwise nothing came back at all.
        throw new EmailDeliveryError(status ? "invalid_response" : "network_error", status);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
