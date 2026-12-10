/**
 * Content Security Policy construction (pure; no I/O). The proxy generates one nonce per document
 * request and sends the same policy on the forwarded request (so Next.js nonces its own scripts)
 * and on the response. See docs/development/SECURITY.md.
 */

/** A base64 nonce: letters, digits, `+`, `/` and trailing `=` only, so it cannot end the quote. */
const NONCE_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

/**
 * Hashes of the one third-party stylesheet injected at runtime without a nonce: `sonner` (the toast
 * library) creates an empty `<style>` element and then appends its CSS, so the browser checks both
 * the empty content and the full CSS. `tests/unit/csp.test.ts` recomputes the second hash from the
 * installed package, so a sonner upgrade that changes its CSS fails the tests instead of silently
 * unstyling toasts in production.
 */
export const SONNER_STYLE_HASHES = [
  "'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='", // empty string
  "'sha256-StEaX+se6YS7pqjzrzMIA0KaX9zF/8zAhvQXZAe5epY='", // sonner 2.0.8 injected CSS
] as const;

/** 128 random bits from the Web Crypto API, base64-encoded. */
export function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

export function buildContentSecurityPolicy(params: { nonce: string; isDev: boolean }): string {
  const { nonce, isDev } = params;
  if (!NONCE_PATTERN.test(nonce)) throw new Error("CSP nonce must be base64");
  const directives: string[] = [
    "default-src 'self'",
    // React needs eval only in development (error-stack reconstruction); never in production.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // The development runtime (HMR CSS, dev overlay) injects un-nonced <style> elements, so
    // development allows inline styles as the Next.js 16 CSP guide does. A nonce or hash in the same
    // directive would make browsers ignore 'unsafe-inline', so development drops them. Production
    // is nonce/hash only.
    isDev
      ? "style-src 'self' 'unsafe-inline'"
      : `style-src 'self' 'nonce-${nonce}' ${SONNER_STYLE_HASHES.join(" ")}`,
    // A few components set dynamic `style` attributes (progress widths, positions). Attributes
    // cannot carry a nonce; inline <style> elements stay nonce-only in production.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (!isDev) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}
