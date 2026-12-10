import { NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { clientAddressFromHeaders } from "@/lib/security/client-address";
import { RATE_LIMITS } from "@/lib/security/rate-limit";
import { consumeRateLimit } from "@/server/services/rate-limit.service";

/**
 * Liveness + database reachability. Safe to expose; returns no data. Limited per client (ADR 0024)
 * so it cannot be used to hammer the database; counting itself is the database probe's first step.
 */
export async function GET(request: NextRequest) {
  try {
    const limit = await consumeRateLimit(prisma, {
      rule: RATE_LIMITS.health,
      clientAddress: clientAddressFromHeaders(request.headers),
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "ok" });
  } catch {
    return NextResponse.json({ status: "degraded", database: "unreachable" }, { status: 503 });
  }
}
