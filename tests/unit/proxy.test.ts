import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";

import { config, proxy } from "@/proxy";

const BASE = "http://localhost:3000";

function forwarded(response: Response, name: string): string | null {
  return response.headers.get(`x-middleware-request-${name}`);
}

function nonceOf(policy: string | null): string | undefined {
  return policy?.match(/'nonce-([^']+)'/)?.[1];
}

describe("proxy content security policy", () => {
  it("sends the same nonce policy on the forwarded request and the response", () => {
    const response = proxy(new NextRequest(`${BASE}/`));
    const policy = response.headers.get("content-security-policy");
    expect(policy).toContain("'strict-dynamic'");
    expect(forwarded(response, "content-security-policy")).toBe(policy);
    const nonce = nonceOf(policy);
    expect(nonce).toBeTruthy();
    expect(forwarded(response, "x-nonce")).toBe(nonce);
    // Forwarded headers are listed so Next applies them to the request.
    const overridden = response.headers.get("x-middleware-override-headers")?.split(",") ?? [];
    expect(overridden).toEqual(expect.arrayContaining(["content-security-policy", "x-nonce"]));
  });

  it("uses a fresh nonce for every request", () => {
    const a = nonceOf(proxy(new NextRequest(`${BASE}/`)).headers.get("content-security-policy"));
    const b = nonceOf(proxy(new NextRequest(`${BASE}/`)).headers.get("content-security-policy"));
    expect(a).not.toBe(b);
  });

  it("ignores a nonce or policy supplied by the client", () => {
    const request = new NextRequest(`${BASE}/`, {
      headers: { "x-nonce": "attacker", "content-security-policy": "script-src *" },
    });
    const response = proxy(request);
    expect(forwarded(response, "x-nonce")).not.toBe("attacker");
    expect(forwarded(response, "content-security-policy")).not.toBe("script-src *");
  });

  it("keeps the CSP on the optimistic parent redirect", () => {
    const response = proxy(new NextRequest(`${BASE}/parent/tasks`));
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.pathname).toBe("/sign-in");
    expect(location.searchParams.get("next")).toBe("/parent/tasks");
    expect(nonceOf(response.headers.get("content-security-policy"))).toBeTruthy();
  });

  it("keeps the CSP on the optimistic child redirect and leaves child sign-in open", () => {
    const redirected = proxy(new NextRequest(`${BASE}/child/rewards`));
    expect(redirected.status).toBe(307);
    expect(new URL(redirected.headers.get("location") ?? "").pathname).toBe("/child/sign-in");
    expect(redirected.headers.get("content-security-policy")).toContain("'nonce-");

    const signIn = proxy(new NextRequest(`${BASE}/child/sign-in`));
    expect(signIn.headers.get("location")).toBeNull();
    expect(signIn.headers.get("content-security-policy")).toContain("'nonce-");
  });

  it("passes requests with session cookies through", () => {
    const parent = new NextRequest(`${BASE}/parent`, {
      headers: { cookie: "better-auth.session_token=x" },
    });
    expect(proxy(parent).headers.get("location")).toBeNull();
    const child = new NextRequest(`${BASE}/child`, { headers: { cookie: "cq_child_session=x" } });
    expect(proxy(child).headers.get("location")).toBeNull();
  });
});

describe("proxy matcher", () => {
  const matches = (url: string, headers?: Record<string, string>) =>
    unstable_doesMiddlewareMatch({ config, url, headers });

  it("runs on document routes", () => {
    for (const url of ["/", "/sign-in", "/invite/abc", "/parent/tasks", "/child", "/dev/outbox"]) {
      expect(matches(url), url).toBe(true);
    }
  });

  it("skips API routes, static assets, images, favicon and prefetches", () => {
    for (const url of [
      "/api/health",
      "/api/auth/session",
      "/_next/static/chunks/app.js",
      "/_next/image?url=x",
      "/favicon.ico",
    ]) {
      expect(matches(url), url).toBe(false);
    }
    expect(matches("/parent", { "next-router-prefetch": "1" })).toBe(false);
    expect(matches("/parent", { purpose: "prefetch" })).toBe(false);
  });
});
