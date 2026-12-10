import { NextResponse, type NextRequest } from "next/server";

import { CHILD_SESSION_COOKIE } from "@/lib/auth/child-session";
import { buildContentSecurityPolicy, generateNonce } from "@/lib/security/csp";

/**
 * Request proxy (Next.js 16 "proxy", formerly middleware). Two jobs:
 *
 * 1. Content Security Policy: a fresh nonce per document request. The policy is put on the
 *    forwarded request (Next.js reads the nonce from it and nonces its own scripts/styles) and on
 *    the response, including redirects. Client-supplied `x-nonce`/CSP headers are overwritten.
 * 2. OPTIMISTIC route gating based on cookie presence only, for fast redirects of obviously
 *    unauthenticated requests. Real authorization is always enforced server-side in layouts,
 *    server actions and route handlers (see src/server/policies). Never rely on this file alone.
 */
const PARENT_COOKIE_NAMES = ["better-auth.session_token", "__Secure-better-auth.session_token"];

function optimisticRedirect(request: NextRequest): URL | null {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/parent")) {
    const hasParentCookie = PARENT_COOKIE_NAMES.some((name) => request.cookies.has(name));
    if (!hasParentCookie) {
      const url = new URL("/sign-in", request.url);
      url.searchParams.set("next", pathname);
      return url;
    }
  }
  if (pathname.startsWith("/child") && pathname !== "/child/sign-in") {
    if (!request.cookies.has(CHILD_SESSION_COOKIE)) return new URL("/child/sign-in", request.url);
  }
  return null;
}

export function proxy(request: NextRequest) {
  const nonce = generateNonce();
  const policy = buildContentSecurityPolicy({
    nonce,
    isDev: process.env.NODE_ENV === "development",
  });

  const redirectTo = optimisticRedirect(request);
  if (redirectTo) {
    const redirect = NextResponse.redirect(redirectTo);
    redirect.headers.set("Content-Security-Policy", policy);
    return redirect;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    /*
     * Every document route except API routes, static files, image optimization and the favicon.
     * Prefetches are skipped (Next 16 CSP guide): they reuse the page's nonce.
     */
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
