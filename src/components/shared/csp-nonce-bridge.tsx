"use client";

import { setNonce } from "get-nonce";
import { useEffect } from "react";

/**
 * Lets Radix's scroll lock (react-remove-scroll → react-style-singleton) nonce the `<style>` it injects
 * when a dialog opens; without a nonce the nonce-based CSP blocks it (docs/development/SECURITY.md).
 *
 * The nonce is read from a script Next.js nonced in this document rather than passed as a prop: the
 * document's CSP is fixed when it loads, while a server re-render (`router.refresh`) would bring the
 * nonce of a newer request. Browsers hide the `nonce` attribute but expose the `.nonce` property.
 */
export function CspNonceBridge() {
  useEffect(() => {
    const nonce = document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
    if (nonce) setNonce(nonce);
  }, []);
  return null;
}
