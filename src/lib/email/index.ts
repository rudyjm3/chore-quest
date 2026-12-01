import type { EmailSender } from "./types";

export type { EmailKind, EmailMessage, EmailSender } from "./types";

type EmailSenderFactory = () => EmailSender;

interface Registry {
  factory?: EmailSenderFactory;
  sender?: EmailSender;
}

// Kept on globalThis so the instrumentation bundle and route/action bundles, which a bundler may
// load as separate module instances, still share one registration.
const REGISTRY_KEY = Symbol.for("chore-quest.email-sender-registry");
const globals = globalThis as typeof globalThis & { [REGISTRY_KEY]?: Registry };

function registry(): Registry {
  return (globals[REGISTRY_KEY] ??= {});
}

/**
 * Registers how the configured sender is built. `src/lib` cannot import `src/server`, so the
 * composition (which touches `email_outbox`) is supplied by the entry point: `src/instrumentation.ts`
 * for the Next server, an explicit call in seeds and integration tests. Registering the same
 * factory again is a no-op; registering a different one throws rather than silently swapping the
 * sender that is already in use.
 */
export function registerEmailSenderFactory(next: EmailSenderFactory): void {
  const state = registry();
  if (state.factory === next) return;
  if (state.factory) {
    throw new Error("An email sender factory is already registered");
  }
  state.factory = next;
}

/**
 * The configured sender (`EMAIL_DRIVER`, default "dev"). Fails closed before registration instead
 * of silently dropping mail.
 */
export function getEmailSender(): EmailSender {
  const state = registry();
  if (state.sender) return state.sender;
  if (!state.factory) {
    throw new Error(
      "Email sender is not registered (register it in src/instrumentation.ts or the entry point)",
    );
  }
  state.sender = state.factory();
  return state.sender;
}

/** Test-only seam: clears the registration so a suite can register its own database client. */
export function resetEmailSenderRegistryForTests(): void {
  globals[REGISTRY_KEY] = {};
}
