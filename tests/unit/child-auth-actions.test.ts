import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppError } from "@/lib/errors";
import { RATE_LIMITS } from "@/lib/security/rate-limit";

const mocks = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(),
  lookupFamilyForChildSignIn: vi.fn(),
  signInChild: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-real-ip": "198.51.100.9" }),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/db/prisma", () => ({ prisma: { tag: "prisma" } }));
vi.mock("@/lib/auth/child-session-cookie", () => ({
  setChildSessionCookie: vi.fn(),
  clearChildSessionCookie: vi.fn(),
}));
vi.mock("@/server/policies/context", () => ({
  getChildContext: vi.fn(),
  requireChildContext: vi.fn(),
}));
vi.mock("@/server/services/rate-limit.service", () => ({
  enforceRateLimit: mocks.enforceRateLimit,
}));
vi.mock("@/server/services/child.service", () => ({
  lookupFamilyForChildSignIn: mocks.lookupFamilyForChildSignIn,
  signInChild: mocks.signInChild,
  revokeChildSession: vi.fn(),
}));
vi.mock("@/server/services/adventure.service", () => ({}));
vi.mock("@/server/services/crew-camp.service", () => ({}));
vi.mock("@/server/services/location.service", () => ({}));
vi.mock("@/server/services/inventory.service", () => ({}));

import { childSignInAction, lookupFamilyAction } from "@/features/adventures/actions";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}

const limited = () => {
  mocks.enforceRateLimit.mockImplementation(async (_db, params: { message: string }) => {
    throw new AppError("RATE_LIMITED", params.message);
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.enforceRateLimit.mockResolvedValue(undefined);
});

describe("public child-auth actions are rate limited per client", () => {
  it("family lookup counts against the family-lookup limit for this client", async () => {
    mocks.lookupFamilyForChildSignIn.mockResolvedValue(null);
    const result = await lookupFamilyAction(null, form({ familyCode: "ABCD1234" }));
    expect(result).toEqual({ ok: true, data: { found: false } });
    expect(mocks.enforceRateLimit).toHaveBeenCalledWith(
      { tag: "prisma" },
      expect.objectContaining({
        rule: RATE_LIMITS.familyLookup,
        clientAddress: "198.51.100.9",
      }),
    );
  });

  it("family lookup returns RATE_LIMITED without looking anything up", async () => {
    limited();
    const result = await lookupFamilyAction(null, form({ familyCode: "ABCD1234" }));
    expect(result).toMatchObject({ ok: false, error: { code: "RATE_LIMITED" } });
    expect(mocks.lookupFamilyForChildSignIn).not.toHaveBeenCalled();
  });

  it("PIN sign-in returns RATE_LIMITED without checking the code, child or PIN", async () => {
    limited();
    const result = await childSignInAction(
      null,
      form({ familyCode: "ABCD1234", childId: crypto.randomUUID(), pin: "1234" }),
    );
    expect(result).toMatchObject({ ok: false, error: { code: "RATE_LIMITED" } });
    expect(mocks.signInChild).not.toHaveBeenCalled();
    expect(mocks.enforceRateLimit).toHaveBeenCalledWith(
      { tag: "prisma" },
      expect.objectContaining({ rule: RATE_LIMITS.childSignIn, clientAddress: "198.51.100.9" }),
    );
  });

  it("is limited even when the input is invalid, and the message reveals nothing", async () => {
    limited();
    const lookup = await lookupFamilyAction(null, form({ familyCode: "" }));
    const signIn = await childSignInAction(null, form({}));
    expect(lookup).toMatchObject({ ok: false, error: { code: "RATE_LIMITED" } });
    expect(signIn).toMatchObject({ ok: false, error: { code: "RATE_LIMITED" } });
    if (lookup.ok || signIn.ok) throw new Error("expected failures");
    expect(lookup.error.message).toBe(signIn.error.message);
    expect(lookup.error.message).not.toMatch(/code|pin|child|family/i);
  });

  it("fails closed when the limiter database call fails", async () => {
    mocks.enforceRateLimit.mockRejectedValue(new Error("database unavailable"));
    const lookup = await lookupFamilyAction(null, form({ familyCode: "ABCD1234" }));
    const signIn = await childSignInAction(
      null,
      form({ familyCode: "ABCD1234", childId: crypto.randomUUID(), pin: "1234" }),
    );
    expect(lookup).toMatchObject({ ok: false });
    expect(signIn).toMatchObject({ ok: false });
    expect(mocks.lookupFamilyForChildSignIn).not.toHaveBeenCalled();
    expect(mocks.signInChild).not.toHaveBeenCalled();
  });
});
