import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getServerEnv, resetServerEnvCache } from "@/lib/env";

beforeEach(() => {
  resetServerEnvCache();
  vi.stubEnv("DATABASE_URL", "postgresql://localhost/unit");
  vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32));
  vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");
  vi.stubEnv("CHILD_SESSION_SECRET", "y".repeat(32));
  vi.stubEnv("CRON_SECRET", "z".repeat(16));
  vi.stubEnv("REQUIRE_EMAIL_VERIFICATION", "true");
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetServerEnvCache();
});

function email(driver: string | undefined, apiKey?: string, from?: string) {
  vi.stubEnv("EMAIL_DRIVER", driver);
  vi.stubEnv("EMAIL_API_KEY", apiKey);
  vi.stubEnv("EMAIL_FROM", from);
}

describe("email environment validation", () => {
  it.each([undefined, ""])("dev needs no provider values (%j)", (blank) => {
    email("dev", blank, blank);
    const env = getServerEnv();
    expect(env.EMAIL_DRIVER).toBe("dev");
    expect(env.EMAIL_API_KEY).toBeUndefined();
    expect(env.EMAIL_FROM).toBeUndefined();
  });

  it("defaults to the dev driver", () => {
    email(undefined);
    expect(getServerEnv().EMAIL_DRIVER).toBe("dev");
  });

  it.each(["no-reply@example.com", "Chore Quests <no-reply@example.com>"])(
    "accepts resend with sender %s",
    (from) => {
      email("resend", "key", from);
      expect(getServerEnv()).toMatchObject({ EMAIL_DRIVER: "resend", EMAIL_FROM: from });
    },
  );

  it.each([undefined, "", "   "])("rejects resend with API key %j", (apiKey) => {
    email("resend", apiKey, "no-reply@example.com");
    expect(() => getServerEnv()).toThrow(/EMAIL_API_KEY is required/);
  });

  it("rejects resend without a sender", () => {
    email("resend", "key");
    expect(() => getServerEnv()).toThrow(/EMAIL_FROM is required/);
  });

  it.each([
    "no-reply@example.com\r\nBcc: other@example.com",
    "Chore\nQuests <no-reply@example.com>",
    "no-reply@example.com\n",
    "Chore Quests",
    "Chore Quests <not-an-address>",
    "<no-reply@example.com> trailing",
  ])("rejects sender %j without echoing it", (from) => {
    email("resend", "secret-key", from);
    expect(() => getServerEnv()).toThrow(/EMAIL_FROM must be/);
    expect(() => getServerEnv()).not.toThrow(/secret-key|example\.com|Chore/);
  });

  it("rejects an unknown driver", () => {
    email("smtp");
    expect(() => getServerEnv()).toThrow(/EMAIL_DRIVER/);
  });
});
