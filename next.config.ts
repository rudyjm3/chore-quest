import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components (PPR + "use cache") is intentionally disabled for the
  // foundation: every authenticated route is request-bound. Revisit in a later
  // milestone once static shells are worth the extra Suspense discipline.
  // See docs/architecture/adr/0003-next-cache-components-deferred.md.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Security headers applied to every response. The nonce-based CSP is per request, so it is set
  // in src/proxy.ts (see docs/development/SECURITY.md). HSTS is production-only so local
  // http://localhost keeps working.
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NODE_ENV === "production") {
      headers.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains",
      });
    }
    return [{ source: "/(.*)", headers }];
  },
};

export default nextConfig;
