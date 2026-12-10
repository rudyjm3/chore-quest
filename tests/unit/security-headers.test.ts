import { afterEach, describe, expect, it, vi } from "vitest";

import nextConfig from "../../next.config";

afterEach(() => vi.unstubAllEnvs());

async function globalHeaders(): Promise<Map<string, string>> {
  const rules = (await nextConfig.headers?.()) ?? [];
  const all = rules.find((rule) => rule.source === "/(.*)");
  return new Map((all?.headers ?? []).map((h) => [h.key.toLowerCase(), h.value]));
}

describe("global security headers", () => {
  it("adds HSTS in production and keeps the existing headers", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const headers = await globalHeaders();
    expect(headers.get("strict-transport-security")).toBe("max-age=31536000; includeSubDomains");
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("x-frame-options")).toBe("DENY");
    expect(headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("permissions-policy")).toBe("camera=(), microphone=(), geolocation=()");
  });

  it("never sends HSTS outside production (local http must keep working)", async () => {
    for (const env of ["development", "test"]) {
      vi.stubEnv("NODE_ENV", env);
      const headers = await globalHeaders();
      expect(headers.has("strict-transport-security"), env).toBe(false);
      expect(headers.get("x-frame-options")).toBe("DENY");
    }
  });
});
