import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  getEmailSender,
  registerEmailSenderFactory,
  resetEmailSenderRegistryForTests,
  type EmailSender,
} from "@/lib/email";

const sender = (): EmailSender => ({ send: async () => {} });

describe("email sender registry", () => {
  beforeEach(() => resetEmailSenderRegistryForTests());
  afterEach(() => resetEmailSenderRegistryForTests());

  it("fails closed before registration", () => {
    expect(() => getEmailSender()).toThrow(/not registered/);
  });

  it("builds the sender once and reuses it", () => {
    let built = 0;
    registerEmailSenderFactory(() => {
      built += 1;
      return sender();
    });
    expect(getEmailSender()).toBe(getEmailSender());
    expect(built).toBe(1);
  });

  it("treats re-registering the same factory as a no-op", () => {
    const factory = sender;
    registerEmailSenderFactory(factory);
    const first = getEmailSender();
    registerEmailSenderFactory(factory);
    expect(getEmailSender()).toBe(first);
  });

  it("rejects a conflicting registration without replacing the sender", () => {
    const first = sender();
    registerEmailSenderFactory(() => first);
    expect(() => registerEmailSenderFactory(() => sender())).toThrow(/already registered/);
    expect(getEmailSender()).toBe(first);
  });

  it("the reset seam allows a fresh registration", () => {
    registerEmailSenderFactory(sender);
    resetEmailSenderRegistryForTests();
    expect(() => getEmailSender()).toThrow(/not registered/);
  });
});
