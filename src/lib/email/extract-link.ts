/** First http(s) URL in a message body, or null. Pure helper for tests and the dev outbox page. */
export function extractLink(text: string): string | null {
  return /https?:\/\/[^\s]+/.exec(text)?.[0] ?? null;
}
