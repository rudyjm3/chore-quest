import { z } from "zod";

/**
 * Server-side environment validation.
 *
 * Import this module only from server code. Values are validated once at
 * startup so misconfiguration fails fast with a readable message instead of
 * surfacing as an obscure runtime error later.
 */

/** Treat `VAR=""` (a blank line copied from .env.example) as unset. */
const optionalText = z
  .string()
  .optional()
  .transform((value) => (value?.trim() ? value : undefined));

/** `address@example.com` or `Display Name <address@example.com>`, with no header injection. */
function isSenderMailbox(value: string): boolean {
  if (/[\r\n]/.test(value)) return false;
  const address = /^[^<>]*<([^<>]+)>$/.exec(value.trim())?.[1] ?? value.trim();
  return z.email().safeParse(address).success;
}

const serverEnvObject = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  TEST_DATABASE_URL: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url(),
  NEXT_PUBLIC_APP_URL: z.url(),
  CHILD_SESSION_SECRET: z.string().min(32, "CHILD_SESSION_SECRET must be at least 32 characters"),
  /** Outgoing mail driver: "dev" stores in email_outbox only; see docs/development/EMAIL.md. */
  EMAIL_DRIVER: z.enum(["dev", "resend"]).default("dev"),
  /** Provider secret (server only). Required when EMAIL_DRIVER=resend. */
  EMAIL_API_KEY: optionalText,
  /** Sender mailbox. Required when EMAIL_DRIVER=resend. */
  EMAIL_FROM: optionalText.refine((value) => value === undefined || isSenderMailbox(value), {
    message: "EMAIL_FROM must be a single-line mailbox: address or Display Name <address>",
  }),
  /** Require a verified email before a parent can sign in. Set "false" only until a provider exists. */
  REQUIRE_EMAIL_VERIFICATION: z.enum(["true", "false"]).default("true"),
  /** Bearer secret for /api/cron/*. Optional so dev works; when unset the cron route is disabled. */
  CRON_SECRET: z.string().min(16, "CRON_SECRET must be at least 16 characters").optional(),
});

const serverEnvSchema = serverEnvObject.superRefine((env, ctx) => {
  if (env.EMAIL_DRIVER !== "resend") return;
  for (const name of ["EMAIL_API_KEY", "EMAIL_FROM"] as const) {
    if (!env[name]) {
      ctx.addIssue({
        code: "custom",
        path: [name],
        message: `${name} is required when EMAIL_DRIVER=resend`,
      });
    }
  }
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid server environment configuration:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}

/** Test helper: clear the cached env so a test can re-validate. */
export function resetServerEnvCache(): void {
  cached = undefined;
}
