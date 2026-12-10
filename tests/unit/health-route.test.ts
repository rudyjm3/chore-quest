import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RATE_LIMITS } from "@/lib/security/rate-limit";

const mocks = vi.hoisted(() => ({
  consumeRateLimit: vi.fn(),
  queryRaw: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({ prisma: { $queryRaw: mocks.queryRaw } }));
vi.mock("@/server/services/rate-limit.service", () => ({
  consumeRateLimit: mocks.consumeRateLimit,
}));

import { GET } from "@/app/api/health/route";

const request = () =>
  new NextRequest("http://localhost/api/health", { headers: { "x-real-ip": "198.51.100.20" } });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.queryRaw.mockResolvedValue([{ "?column?": 1 }]);
});

describe("health endpoint", () => {
  it("reports ok within the per-client limit", async () => {
    mocks.consumeRateLimit.mockResolvedValue({ allowed: true, count: 1, retryAfterSeconds: 30 });
    const res = await GET(request());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", database: "ok" });
    expect(mocks.consumeRateLimit).toHaveBeenCalledWith(expect.anything(), {
      rule: RATE_LIMITS.health,
      clientAddress: "198.51.100.20",
    });
  });

  it("returns 429 with Retry-After once over the limit, without probing the database", async () => {
    mocks.consumeRateLimit.mockResolvedValue({ allowed: false, count: 61, retryAfterSeconds: 42 });
    const res = await GET(request());
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("42");
    expect(await res.json()).toEqual({ error: "Too many requests" });
    expect(mocks.queryRaw).not.toHaveBeenCalled();
  });

  it("reports degraded (not a crash) when the database is unreachable", async () => {
    mocks.consumeRateLimit.mockRejectedValue(new Error("connection refused"));
    const res = await GET(request());
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: "degraded", database: "unreachable" });
  });
});
