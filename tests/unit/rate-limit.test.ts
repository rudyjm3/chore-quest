import { describe, expect, it } from "vitest";

import { clientAddressFromHeaders } from "@/lib/security/client-address";
import { RATE_LIMITS, fixedWindow, hashRateLimitKey } from "@/lib/security/rate-limit";

const SECRET = "a-test-secret-that-is-long-enough-0123456789";

describe("rate-limit rules", () => {
  it("match the approved limits", () => {
    expect(RATE_LIMITS.familyLookup).toEqual({
      scope: "family-lookup",
      limit: 20,
      windowSeconds: 600,
    });
    expect(RATE_LIMITS.childSignIn).toEqual({
      scope: "child-signin",
      limit: 10,
      windowSeconds: 600,
    });
    expect(RATE_LIMITS.health).toEqual({ scope: "health", limit: 60, windowSeconds: 60 });
  });
});

describe("fixedWindow", () => {
  it("aligns the window to multiples of its length", () => {
    const now = new Date("2026-12-10T10:07:30.500Z");
    const w = fixedWindow(now, 600);
    expect(w.windowStart.toISOString()).toBe("2026-12-10T10:00:00.000Z");
    expect(w.expiresAt.toISOString()).toBe("2026-12-10T10:10:00.000Z");
    expect(w.retryAfterSeconds).toBe(150);
  });

  it("starts a new window exactly at the boundary", () => {
    const w = fixedWindow(new Date("2026-12-10T10:10:00.000Z"), 600);
    expect(w.windowStart.toISOString()).toBe("2026-12-10T10:10:00.000Z");
    expect(w.retryAfterSeconds).toBe(600);
  });

  it("never asks a client to retry after less than one second", () => {
    const w = fixedWindow(new Date("2026-12-10T10:00:59.999Z"), 60);
    expect(w.retryAfterSeconds).toBe(1);
  });
});

describe("hashRateLimitKey", () => {
  it("is a stable hex HMAC that never contains the address", () => {
    const a = hashRateLimitKey(SECRET, "health", "203.0.113.7");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(hashRateLimitKey(SECRET, "health", "203.0.113.7")).toBe(a);
    expect(a).not.toContain("203");
  });

  it("separates scopes, addresses and secrets", () => {
    const base = hashRateLimitKey(SECRET, "health", "203.0.113.7");
    expect(hashRateLimitKey(SECRET, "child-signin", "203.0.113.7")).not.toBe(base);
    expect(hashRateLimitKey(SECRET, "health", "203.0.113.8")).not.toBe(base);
    expect(hashRateLimitKey(`${SECRET}x`, "health", "203.0.113.7")).not.toBe(base);
    // The separator stops ("ab","c") colliding with ("a","bc").
    expect(hashRateLimitKey(SECRET, "ab", "c")).not.toBe(hashRateLimitKey(SECRET, "a", "bc"));
  });
});

describe("clientAddressFromHeaders", () => {
  const h = (init: Record<string, string>) => new Headers(init);

  it("prefers the platform header, then x-real-ip, then the first forwarded hop", () => {
    expect(
      clientAddressFromHeaders(
        h({
          "x-vercel-forwarded-for": "198.51.100.1",
          "x-real-ip": "198.51.100.2",
          "x-forwarded-for": "198.51.100.3",
        }),
      ),
    ).toBe("198.51.100.1");
    expect(
      clientAddressFromHeaders(
        h({ "x-real-ip": "198.51.100.2", "x-forwarded-for": "198.51.100.3" }),
      ),
    ).toBe("198.51.100.2");
    expect(clientAddressFromHeaders(h({ "x-forwarded-for": " 198.51.100.3 , 10.0.0.1" }))).toBe(
      "198.51.100.3",
    );
  });

  it("normalizes case and falls back to a shared bucket when nothing usable is present", () => {
    expect(clientAddressFromHeaders(h({ "x-real-ip": "2001:DB8::1" }))).toBe("2001:db8::1");
    expect(clientAddressFromHeaders(h({ "x-real-ip": "::FFFF:198.51.100.2" }))).toBe(
      "198.51.100.2",
    );
    expect(clientAddressFromHeaders(h({ "x-real-ip": "::ffff:256.0.0.1" }))).toBe(
      "::ffff:256.0.0.1",
    );
    expect(clientAddressFromHeaders(h({ "x-real-ip": "::ffff:999.1.1.1" }))).toBe(
      "::ffff:999.1.1.1",
    );
    expect(clientAddressFromHeaders(h({}))).toBe("unknown");
    expect(clientAddressFromHeaders(h({ "x-forwarded-for": " , " }))).toBe("unknown");
    expect(clientAddressFromHeaders(h({ "x-real-ip": "x".repeat(200) }))).toBe("unknown");
  });
});
