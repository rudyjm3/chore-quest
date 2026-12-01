/**
 * Runs once when a Next.js server instance starts (not during `next build`). Validating here makes
 * an incomplete configuration, such as EMAIL_DRIVER=resend without credentials, fail at startup
 * rather than on the first email.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { getServerEnv } = await import("@/lib/env");
  getServerEnv();
}
