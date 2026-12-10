import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { SONNER_STYLE_HASHES, buildContentSecurityPolicy, generateNonce } from "@/lib/security/csp";

const STYLE_SRC = `'self' 'nonce-abc123' ${SONNER_STYLE_HASHES.join(" ")}`;

function directives(policy: string): Map<string, string> {
  return new Map(
    policy
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [name, ...values] = part.split(" ");
        return [name, values.join(" ")] as const;
      }),
  );
}

describe("content security policy", () => {
  it("builds the strict production policy", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDev: false });
    const d = directives(policy);
    expect(d.get("default-src")).toBe("'self'");
    expect(d.get("script-src")).toBe("'self' 'nonce-abc123' 'strict-dynamic'");
    expect(d.get("style-src")).toBe(STYLE_SRC);
    expect(d.get("style-src-attr")).toBe("'unsafe-inline'");
    expect(d.get("img-src")).toBe("'self' blob: data:");
    expect(d.get("font-src")).toBe("'self'");
    expect(d.get("connect-src")).toBe("'self'");
    expect(d.get("media-src")).toBe("'self'");
    expect(d.get("object-src")).toBe("'none'");
    expect(d.get("base-uri")).toBe("'self'");
    expect(d.get("form-action")).toBe("'self'");
    expect(d.get("frame-ancestors")).toBe("'none'");
    expect(d.has("upgrade-insecure-requests")).toBe(true);
    expect(policy).not.toContain("unsafe-eval");
  });

  it("loosens only eval, inline <style> and plain http, and only in development", () => {
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDev: true });
    const d = directives(policy);
    expect(d.get("script-src")).toBe("'self' 'nonce-abc123' 'strict-dynamic' 'unsafe-eval'");
    expect(d.has("upgrade-insecure-requests")).toBe(false);
    // The dev runtime injects un-nonced styles (Next.js 16 CSP guide); a nonce or hash would make
    // browsers ignore 'unsafe-inline', so the dev style-src carries neither.
    expect(d.get("style-src")).toBe("'self' 'unsafe-inline'");
    // Scripts stay nonce-only even in development.
    expect(d.get("script-src")).not.toContain("unsafe-inline");
    // Production never allows inline <style> without a nonce or hash.
    const production = directives(buildContentSecurityPolicy({ nonce: "abc123", isDev: false }));
    expect(production.get("style-src")).toBe(STYLE_SRC);
    expect(production.get("style-src")).not.toContain("unsafe-inline");
  });

  it("puts the given nonce in every nonce source", () => {
    const policy = buildContentSecurityPolicy({ nonce: "Zm9v", isDev: false });
    expect(policy.match(/'nonce-[^']*'/g)).toEqual(["'nonce-Zm9v'", "'nonce-Zm9v'"]);
  });

  it("is a single header line", () => {
    for (const isDev of [true, false]) {
      const policy = buildContentSecurityPolicy({ nonce: "n", isDev });
      expect(policy).not.toMatch(/[\r\n]/);
      expect(policy).not.toMatch(/\s{2,}/);
      expect(policy).toBe(policy.trim());
    }
  });

  it("rejects a nonce that could break out of the source expression", () => {
    expect(() =>
      buildContentSecurityPolicy({ nonce: "a' 'unsafe-inline", isDev: false }),
    ).toThrow();
    expect(() => buildContentSecurityPolicy({ nonce: "", isDev: false })).toThrow();
  });

  it("allows exactly the stylesheet the installed sonner injects at runtime", () => {
    // sonner's __insertCSS("…") call: the empty <style> it appends first, then that CSS.
    const bundle = readFileSync(
      path.resolve(__dirname, "../../node_modules/sonner/dist/index.mjs"),
      "utf8",
    );
    const literal = bundle.match(/__insertCSS\(("(?:[^"\\]|\\.)*")\)/)?.[1];
    expect(literal).toBeTruthy();
    const sha = (text: string) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;
    expect([...SONNER_STYLE_HASHES]).toEqual([sha(""), sha(JSON.parse(literal ?? '""') as string)]);
    // Hashes only ever widen style-src, never script-src.
    const policy = buildContentSecurityPolicy({ nonce: "abc123", isDev: false });
    expect(directives(policy).get("script-src")).not.toContain("sha256");
  });

  it("generates fresh base64 nonces of at least 128 bits", () => {
    const a = generateNonce();
    const b = generateNonce();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    expect(Buffer.from(a, "base64").length).toBeGreaterThanOrEqual(16);
  });
});
