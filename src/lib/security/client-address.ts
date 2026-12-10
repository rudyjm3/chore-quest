import "server-only";

import { isIP } from "node:net";

import { headers } from "next/headers";

/**
 * The one place the client address is derived (ADR 0024). Best effort: it trusts the platform's
 * forwarding headers. On Vercel these are set by the edge and cannot be spoofed by the client; a
 * self-hosted deployment must sit behind a proxy that overwrites them. Vercel Firewall remains the
 * deployment-layer control. The result is only ever HMAC-hashed: never store or log it.
 */
const MAX_ADDRESS_LENGTH = 64;
export const UNKNOWN_CLIENT = "unknown";

function usable(value: string | null | undefined): string | null {
  const trimmed = value?.trim().toLowerCase();
  if (!trimmed || trimmed.length > MAX_ADDRESS_LENGTH) return null;
  const mappedIpv4 = trimmed.startsWith("::ffff:") ? trimmed.slice(7) : undefined;
  if (mappedIpv4 && isIP(mappedIpv4) === 4) return mappedIpv4;
  return trimmed;
}

/** First hop of a comma-separated forwarding list. */
function firstHop(value: string | null): string | null {
  return usable(value?.split(",")[0]);
}

export function clientAddressFromHeaders(requestHeaders: Headers): string {
  return (
    firstHop(requestHeaders.get("x-vercel-forwarded-for")) ??
    usable(requestHeaders.get("x-real-ip")) ??
    firstHop(requestHeaders.get("x-forwarded-for")) ??
    UNKNOWN_CLIENT
  );
}

/** For server actions: the address of the current request. */
export async function currentClientAddress(): Promise<string> {
  return clientAddressFromHeaders(await headers());
}
