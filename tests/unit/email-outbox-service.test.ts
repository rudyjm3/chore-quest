import { afterEach, describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/lib/db/prisma";
import { EmailDeliveryError, type EmailMessage, type ProviderEmailSender } from "@/lib/email/types";
import { createAuditedEmailSender } from "@/server/services/email-outbox.service";

const message: EmailMessage = {
  kind: "reset-password",
  to: "Parent@Example.test",
  subject: "Reset your password",
  text: "https://app.example.test/reset?token=secret-token",
};

function fakeDb() {
  const create = vi.fn<(args: unknown) => Promise<{ id: string }>>(async () => ({ id: "row-1" }));
  const update = vi.fn<(args: unknown) => Promise<object>>(async () => ({}));
  const db = { emailOutbox: { create, update } } as unknown as DbClient;
  return { db, create, update };
}

const accepting = () =>
  ({ send: vi.fn(async () => ({ providerMessageId: "msg_1" })) }) satisfies ProviderEmailSender;

const rejecting = (error: Error) =>
  ({
    send: vi.fn(async () => {
      throw error;
    }),
  }) satisfies ProviderEmailSender;

function captureErrorLog() {
  return vi.spyOn(console, "error").mockImplementation(() => {});
}

afterEach(() => vi.restoreAllMocks());

describe("audited sender", () => {
  it("records PENDING, sends with the row id as idempotency key, then marks SENT", async () => {
    const { db, create, update } = fakeDb();
    const inner = accepting();
    await expect(
      createAuditedEmailSender(db, "resend", inner).send(message),
    ).resolves.toBeUndefined();
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      data: {
        status: "PENDING",
        driver: "resend",
        toAddress: "parent@example.test",
        textBody: message.text,
      },
    });
    expect(inner.send).toHaveBeenCalledWith(message, { idempotencyKey: "row-1" });
    expect(update.mock.calls[0]?.[0]).toMatchObject({
      where: { id: "row-1" },
      data: { status: "SENT", attemptCount: { increment: 1 }, providerMessageId: "msg_1" },
    });
  });

  it("marks FAILED with only the internal code and rethrows", async () => {
    const { db, update } = fakeDb();
    const failure = new EmailDeliveryError("provider_rejected", 422);
    await expect(
      createAuditedEmailSender(db, "resend", rejecting(failure)).send(message),
    ).rejects.toBe(failure);
    expect(update).toHaveBeenCalledTimes(1);
    expect(update.mock.calls[0]?.[0]).toEqual({
      where: { id: "row-1" },
      data: {
        status: "FAILED",
        attemptCount: { increment: 1 },
        lastAttemptAt: expect.any(Date),
        lastErrorCode: "provider_rejected",
      },
    });
  });

  it("never stores or rethrows an unexpected error's text", async () => {
    const { db, update } = fakeDb();
    const raw = new Error(`provider-echo ${message.to}`);
    await expect(
      createAuditedEmailSender(db, "resend", rejecting(raw)).send(message),
    ).rejects.toThrow("Email delivery failed: network_error");
    expect(JSON.stringify(update.mock.calls)).not.toContain("provider-echo");
  });

  it("does not call the provider when the insert fails, and sanitizes the database error", async () => {
    const { db, create } = fakeDb();
    create.mockRejectedValueOnce(new Error(`invalid invocation ${message.text}`));
    const inner = accepting();
    await expect(createAuditedEmailSender(db, "resend", inner).send(message)).rejects.toThrow(
      /^Email outbox insert failed$/,
    );
    expect(inner.send).not.toHaveBeenCalled();
  });

  it("resolves, leaves the row PENDING and logs only id and kind if the SENT update fails", async () => {
    const { db, update } = fakeDb();
    update.mockRejectedValueOnce(new Error(`invalid invocation ${message.to}`));
    const logged = captureErrorLog();
    const inner = accepting();
    await expect(
      createAuditedEmailSender(db, "resend", inner).send(message),
    ).resolves.toBeUndefined();
    expect(inner.send).toHaveBeenCalledTimes(1);
    // Only the failed SENT write: nothing rewrites the PENDING row afterwards.
    expect(update).toHaveBeenCalledTimes(1);
    expect(update.mock.calls[0]?.[0]).toMatchObject({ data: { status: "SENT" } });
    expect(logged).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(logged.mock.calls[0]?.[0]))).toEqual({
      level: "error",
      message: "email.outbox_success_update_failed",
      time: expect.any(String),
      outboxId: "row-1",
      kind: "reset-password",
    });
  });

  it("still reports the delivery failure when the failure update also fails", async () => {
    const { db, update } = fakeDb();
    update.mockRejectedValueOnce(new Error("db down"));
    captureErrorLog();
    await expect(
      createAuditedEmailSender(db, "resend", rejecting(new EmailDeliveryError("timeout"))).send(
        message,
      ),
    ).rejects.toMatchObject({ code: "timeout" });
  });
});
