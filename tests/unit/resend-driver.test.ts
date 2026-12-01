import { describe, expect, it, vi } from "vitest";

import { createResendEmailSender } from "@/lib/email/resend-driver";
import type { EmailMessage } from "@/lib/email/types";

const message: EmailMessage = {
  kind: "verify-email",
  to: "parent@example.test",
  subject: "Confirm your email",
  text: "Open https://app.example.test/verify?token=secret-token",
};
const API_KEY = "test-api-key";
const FROM = "Chore Quests <no-reply@example.test>";

function sender(fetchImpl: typeof fetch, timeoutMs?: number) {
  return createResendEmailSender({ apiKey: API_KEY, from: FROM, fetch: fetchImpl, timeoutMs });
}

const respond = (body: string, status = 200) =>
  vi.fn<typeof fetch>(async () => new Response(body, { status }));

async function failureOf(fetchImpl: typeof fetch, timeoutMs?: number) {
  const error: unknown = await sender(fetchImpl, timeoutMs)
    .send(message)
    .then(
      () => null,
      (reason: unknown) => reason,
    );
  // Nothing sensitive may travel with the error: it is logged by callers.
  const visible = `${String(error)} ${JSON.stringify(error)}`;
  for (const secret of [API_KEY, FROM, message.to, "secret-token", "provider-echo"]) {
    expect(visible).not.toContain(secret);
  }
  return error;
}

describe("resend driver", () => {
  it("posts only from, to, subject and text, and returns the provider id", async () => {
    const fetchImpl = respond(JSON.stringify({ id: "msg_123" }));
    await expect(sender(fetchImpl).send(message, { idempotencyKey: "row-1" })).resolves.toEqual({
      providerMessageId: "msg_123",
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": "row-1",
    });
    expect(JSON.parse(String(init?.body))).toEqual({
      from: FROM,
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
  });

  it("reports a rejection with the status but not the response body", async () => {
    const fetchImpl = respond(JSON.stringify({ message: `provider-echo ${message.to}` }), 422);
    expect(await failureOf(fetchImpl)).toMatchObject({ code: "provider_rejected", status: 422 });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["malformed JSON", "provider-echo {"],
    ["a missing id", JSON.stringify({ note: "provider-echo" })],
    ["an empty id", JSON.stringify({ id: "" })],
    ["a non-object body", "null"],
  ])("treats %s as an invalid response", async (_name, body) => {
    expect(await failureOf(respond(body))).toMatchObject({ code: "invalid_response" });
  });

  it("maps a failed request to network_error", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => {
      throw new TypeError(`provider-echo ${message.to}`);
    });
    expect(await failureOf(fetchImpl)).toMatchObject({ code: "network_error" });
  });

  it("aborts a slow request and reports timeout", async () => {
    let signal: AbortSignal | null | undefined;
    const fetchImpl = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          signal = init?.signal;
          signal?.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    );
    expect(await failureOf(fetchImpl, 10)).toMatchObject({ code: "timeout" });
    expect(signal?.aborted).toBe(true);
  });
});
