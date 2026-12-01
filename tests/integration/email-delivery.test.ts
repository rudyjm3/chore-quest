import { readdirSync, readFileSync } from "node:fs";

import { Client } from "pg";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/lib/auth/auth";
import {
  getEmailSender,
  registerEmailSenderFactory,
  resetEmailSenderRegistryForTests,
} from "@/lib/email";
import { extractLink } from "@/lib/email/extract-link";
import { createResendEmailSender } from "@/lib/email/resend-driver";
import {
  createAuditedEmailSender,
  latestOutboxMessage,
  pruneOutbox,
} from "@/server/services/email-outbox.service";
import { createConfiguredEmailSender } from "@/server/services/email-sender.service";
import { createInvitation, previewInvitation } from "@/server/services/invitation.service";

import { disconnectTestDb, resetHouseholdData, testDb } from "../helpers/db";
import { createFamilyFixture } from "../helpers/fixtures";

// The auth instance uses the app's Prisma singleton: point it at the test database before import.
vi.hoisted(async () => {
  await import("dotenv/config");
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.EMAIL_DRIVER = "dev";
  process.env.REQUIRE_EMAIL_VERIFICATION = "true";
});

// Real sender by default; single tests swap in a failing provider.
vi.mock("@/lib/email", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/email")>();
  return { ...actual, getEmailSender: vi.fn(actual.getEmailSender) };
});

const db = testDb();
// Nothing registers on import: bind the configured sender to the test client explicitly.
resetEmailSenderRegistryForTests();
registerEmailSenderFactory(() => createConfiguredEmailSender(db));
const APP = "http://localhost:3100";
const PASSWORD = "correct-horse-battery";

function resendSender(status: number, body: object) {
  const fetchImpl: typeof fetch = async () => new Response(JSON.stringify(body), { status });
  return createAuditedEmailSender(
    db,
    "resend",
    createResendEmailSender({
      apiKey: "test-key",
      from: "no-reply@example.test",
      fetch: fetchImpl,
    }),
  );
}
const accepted = () => resendSender(200, { id: "msg_ok" });
const rejected = () => resendSender(500, { message: "provider-echo" });

beforeEach(async () => {
  await resetHouseholdData(db);
  await db.emailOutbox.deleteMany();
});
afterEach(() => vi.restoreAllMocks());
afterAll(() => disconnectTestDb());

describe("production email migration", () => {
  it("backfills existing rows and still accepts inserts from the previous release", async () => {
    const migrations = "prisma/migrations";
    const sql = (suffix: string) => {
      const dir = readdirSync(migrations).find((name) => name.endsWith(suffix));
      return readFileSync(`${migrations}/${dir}/migration.sql`, "utf8");
    };
    const original = /CREATE TABLE "email_outbox" \([\s\S]*?\);/.exec(
      sql("_family_invitations_email_outbox"),
    )?.[0];
    const client = new Client({ connectionString: process.env.TEST_DATABASE_URL });
    await client.connect();
    try {
      // A scratch schema inside a rolled-back transaction: the pre-migration table plus one row.
      await client.query("BEGIN");
      await client.query("CREATE SCHEMA email_backfill_check");
      await client.query("SET LOCAL search_path TO email_backfill_check");
      await client.query(original ?? "");
      await client.query(
        `INSERT INTO "email_outbox" ("id", "kind", "toAddress", "subject", "textBody", "createdAt")
         VALUES (gen_random_uuid(), 'verify-email', 'a@example.test', 's', 't', '2026-01-02 03:04:05')`,
      );
      await client.query(sql("_production_email_delivery"));
      const { rows } = await client.query(
        `SELECT "status"::text, "driver", "attemptCount", "providerMessageId", "lastErrorCode",
                "lastAttemptAt" = "createdAt" AS "attemptedAtCreation",
                "sentAt" = "createdAt" AS "sentAtCreation"
         FROM "email_outbox"`,
      );
      expect(rows).toEqual([
        {
          status: "SENT",
          driver: "dev",
          attemptCount: 1,
          providerMessageId: null,
          lastErrorCode: null,
          attemptedAtCreation: true,
          sentAtCreation: true,
        },
      ]);

      // Rolling deploy: the previous release names none of the new columns.
      const legacy = await client.query(
        `INSERT INTO "email_outbox" ("id", "kind", "toAddress", "subject", "textBody")
         VALUES (gen_random_uuid(), 'verify-email', 'b@example.test', 's', 't')
         RETURNING "status"::text, "driver", "attemptCount", "lastAttemptAt", "sentAt"`,
      );
      expect(legacy.rows).toEqual([
        { status: "SENT", driver: "dev", attemptCount: 0, lastAttemptAt: null, sentAt: null },
      ]);
    } finally {
      await client.query("ROLLBACK");
      await client.end();
    }
  });
});

describe("outbox state", () => {
  it("dev driver captures a SENT row with one attempt", async () => {
    await getEmailSender().send({
      kind: "verify-email",
      to: "Dev@Example.test",
      subject: "s",
      text: `${APP}/x`,
    });
    const row = await latestOutboxMessage(db, "dev@example.test");
    expect(row).toMatchObject({
      status: "SENT",
      driver: "dev",
      attemptCount: 1,
      providerMessageId: null,
      lastErrorCode: null,
    });
    expect(row?.sentAt).toBeInstanceOf(Date);
    expect(row?.lastAttemptAt).toEqual(row?.sentAt);
  });

  it("guardian invitation records SENT on acceptance", async () => {
    const f = await createFamilyFixture(db);
    const result = await createInvitation(db, f.ctx, {
      email: "ok@example.test",
      appUrl: APP,
      sender: accepted(),
    });
    expect(result.emailSent).toBe(true);
    expect(await db.emailOutbox.findMany()).toMatchObject([
      { status: "SENT", driver: "resend", attemptCount: 1, providerMessageId: "msg_ok" },
    ]);
  });

  it("guardian invitation survives a provider failure and records FAILED", async () => {
    const f = await createFamilyFixture(db);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await createInvitation(db, f.ctx, {
      email: "no@example.test",
      appUrl: APP,
      sender: rejected(),
    });
    expect(result.emailSent).toBe(false);
    expect(await previewInvitation(db, result.url.split("/invite/")[1] ?? "")).not.toBeNull();
    const rows = await db.emailOutbox.findMany();
    expect(rows).toMatchObject([
      {
        status: "FAILED",
        driver: "resend",
        attemptCount: 1,
        lastErrorCode: "provider_rejected",
        providerMessageId: null,
        sentAt: null,
      },
    ]);
    expect(rows[0]?.lastAttemptAt).toBeInstanceOf(Date);
    expect(JSON.stringify(rows)).not.toContain("provider-echo");
  });

  it("prunes old rows of every status", async () => {
    await getEmailSender().send({
      kind: "verify-email",
      to: "a@example.test",
      subject: "s",
      text: "t",
    });
    await expect(
      rejected().send({ kind: "verify-email", to: "b@example.test", subject: "s", text: "t" }),
    ).rejects.toThrow();
    await db.emailOutbox.updateMany({
      data: { createdAt: new Date(Date.now() - 8 * 86_400_000) },
    });
    expect(await pruneOutbox(db)).toBe(2);
  });
});

describe("auth email flows", () => {
  async function signUp(email: string) {
    await auth.api.signUpEmail({ body: { name: "Parent", email, password: PASSWORD } });
  }

  it("verification and reset create readable links with the dev driver", async () => {
    await signUp("flows@example.test");
    const verify = await latestOutboxMessage(db, "flows@example.test", "verify-email");
    expect(extractLink(verify?.textBody ?? "")).toContain("/verify-email?token=");

    await auth.api.requestPasswordReset({ body: { email: "flows@example.test" } });
    const reset = await latestOutboxMessage(db, "flows@example.test", "reset-password");
    expect(extractLink(reset?.textBody ?? "")).toContain("/reset-password/");
  });

  it("an explicit verification resend reports a delivery failure", async () => {
    await signUp("resend@example.test");
    vi.mocked(getEmailSender).mockReturnValueOnce(rejected());
    await expect(
      auth.api.sendVerificationEmail({ body: { email: "resend@example.test" } }),
    ).rejects.toThrow(/provider_rejected/);
  });

  // Better Auth 1.7 runs these callbacks through `runInBackgroundOrAwait`, which logs and swallows
  // errors (ADR 0023). This pins that behaviour so an upgrade or config change is noticed.
  it("password reset records the failure although Better Auth still answers success", async () => {
    await signUp("reset@example.test");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getEmailSender).mockReturnValueOnce(rejected());
    await expect(
      auth.api.requestPasswordReset({ body: { email: "reset@example.test" } }),
    ).resolves.toMatchObject({ status: true });
    expect(await latestOutboxMessage(db, "reset@example.test", "reset-password")).toMatchObject({
      status: "FAILED",
      lastErrorCode: "provider_rejected",
    });
    expect(logged).toHaveBeenCalled();
    expect(logged.mock.calls.flat().map(String).join(" ")).not.toMatch(
      /reset@example|provider-echo|reset-password\//,
    );
  });
});
