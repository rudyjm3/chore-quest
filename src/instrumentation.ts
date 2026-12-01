/**
 * Runs once when a Next.js server instance starts, before it serves requests (not during
 * `next build`). It is the single app-server bootstrap: validate the environment (so an incomplete
 * configuration such as EMAIL_DRIVER=resend without credentials fails at startup), then register
 * the email sender that Better Auth callbacks resolve (`src/lib` cannot import `src/server`).
 * Non-Next entry points (seeds, tests) register explicitly with their own client.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { getServerEnv } = await import("@/lib/env");
  getServerEnv();
  const [{ prisma }, { registerEmailSenderFactory }, { createConfiguredEmailSender }] =
    await Promise.all([
      import("@/lib/db/prisma"),
      import("@/lib/email"),
      import("@/server/services/email-sender.service"),
    ]);
  registerEmailSenderFactory(() => createConfiguredEmailSender(prisma));
}
