import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

/** Unit tests: pure functions only, no database. */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Next.js resolves `server-only` at build time; under Vitest it is a no-op like on the server.
      "server-only": "next/dist/compiled/server-only/empty.js",
    },
  },
  test: {
    name: "unit",
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    env: { NODE_ENV: "test" },
  },
});
