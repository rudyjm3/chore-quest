import { expect, test } from "@playwright/test";

import { PARENT_STORAGE_STATE, signInAsChild } from "./fixtures";
import { openChildMore } from "./nav";

const ANONYMOUS = { storageState: { cookies: [], origins: [] } };

test.describe("phase 4: Home Port quest board and crew camp", () => {
  test.use({ storageState: PARENT_STORAGE_STATE });

  test("quest board lists quests; crew camp equips and unequips owned gear", async ({
    page,
    browser,
    isMobile,
  }) => {
    test.skip(isMobile, "mutating flow runs once, on desktop");
    test.setTimeout(120_000);

    // Give Ava coins so she can own a cosmetic regardless of earlier runs.
    await page.goto("/parent/rewards");
    const adjust = page.locator("form", {
      has: page.getByRole("button", { name: "Record adjustment" }),
    });
    await adjust.getByLabel("Child").selectOption({ label: "Ava" });
    await adjust.getByLabel("Currency").selectOption("COINS");
    await adjust.getByLabel("Amount (+/−)").fill("100");
    await adjust.getByLabel("Reason").fill("E2E crew camp coins");
    await adjust.getByRole("button", { name: "Record adjustment" }).click();
    await expect(page.locator("[data-sonner-toast]").first()).toContainText("Adjustment recorded");

    const ctx = await browser.newContext(ANONYMOUS);
    const child = await ctx.newPage();
    // Signed-in pages and the Radix dialog (runtime-injected styles) must run under the nonce CSP.
    const cspViolations: string[] = [];
    child.on("console", (message) => {
      if (/content security policy/i.test(message.text())) cspViolations.push(message.text());
    });
    await signInAsChild(page, child, "Ava", "1234");

    // Make sure the adventure is started (idempotent on re-runs).
    await child.goto("/child/adventure");
    const start = child.getByRole("button", { name: /sail|start/i });
    if ((await start.count()) > 0) await start.first().click();

    // Quest board
    await openChildMore(child);
    await child.locator('a[href="/child/port"]:visible').click();
    await child.getByRole("link", { name: /Quest board/ }).click();
    await expect(child.getByRole("heading", { name: "Quest board", exact: true })).toBeVisible();
    const cards = child.getByTestId("quest-card");
    await expect(cards.first()).toBeVisible();
    await expect(child.getByTestId("quest-reward").first()).toContainText("Reward:");
    // Quest detail opens on tap (ADR 0018): description area, steps, reward and place; Escape closes it.
    const detailsButton = child.getByTestId(/^quest-details-/).first();
    expect((await detailsButton.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await detailsButton.click();
    const detail = child.getByTestId("quest-detail");
    await expect(detail).toBeVisible();
    await expect(detail.getByTestId("quest-detail-objective").first()).toBeVisible();
    await expect(detail.getByTestId("quest-detail-reward")).toContainText("Reward:");
    // The dialog zooms in; measure the target once it has settled (a mid-animation scale reads smaller).
    await detail.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const closeButton = detail.getByRole("button", { name: "Close" });
    expect((await closeButton.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await child.keyboard.press("Escape");
    await expect(detail).toHaveCount(0);
    await expect(detailsButton).toBeFocused();
    // Touch target of the back link.
    const back = child.getByRole("link", { name: "← Home Port" });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.click();

    // The dock shows the child's own ship on a nameplate with the app-drawn name, and a way to set sail.
    await child.goto("/child/port/dock");
    const dock = child.getByTestId("dock-ship");
    await expect(dock).toBeVisible();
    await expect(dock).toContainText("Ava's");
    await expect(child.getByTestId("set-sail")).toBeVisible();
    await child.goto("/child/port");

    // Pip's line and the lighthouse hint are static, theme-authored text.
    await expect(child.getByTestId("npc-dialogue")).toContainText("Pip the Parrot");
    await child.getByRole("link", { name: /Lighthouse/ }).click();
    await expect(child.getByRole("heading", { name: "Lighthouse", exact: true })).toBeVisible();
    // One look per local day (ADR 0017): the button on the first visit of the day, the hint afterwards.
    const lookOut = child.getByTestId("look-out");
    if ((await lookOut.count()) > 0) {
      expect((await lookOut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await lookOut.click();
    }
    await expect(child.getByTestId("lighthouse-hint")).toHaveAttribute("data-looked", "true");
    await expect(child.getByTestId("look-out")).toHaveCount(0);
    await expect(child.getByTestId("lighthouse-hint")).toContainText("Come back tomorrow");
    await child.getByRole("link", { name: "← Home Port" }).click();

    // Hidden cove: locked, available or already found depending on earlier runs; never an error.
    await child.getByRole("link", { name: /Hidden cove/ }).click();
    const cove = child.getByTestId("cove-state");
    await expect(cove).toBeVisible();
    const coveState = await cove.getAttribute("data-state");
    expect(["locked", "available", "found"]).toContain(coveState);
    if (coveState === "available") {
      await child.getByTestId("visit-location").click();
      await expect(cove).toHaveAttribute("data-state", "found");
    }
    await child.getByRole("link", { name: "← Home Port" }).click();

    // Make sure Ava owns the captain's hat.
    await child.getByRole("link", { name: /Supply shop/ }).click();
    await expect(child.getByRole("heading", { name: "Supply shop" })).toBeVisible();
    await expect(child.getByTestId("supply-shop")).toBeVisible();
    const hat = child.getByTestId("buy-cosmetic-captain-hat");
    if ((await hat.count()) > 0 && (await hat.isEnabled())) {
      await hat.click();
      await expect(child.locator("[data-sonner-toast]").first()).toContainText("You bought");
    }

    // Crew camp
    await child.goto("/child/port/crew-camp");
    await expect(child.getByRole("heading", { name: "Crew camp", exact: true })).toBeVisible();
    const slot = child.getByTestId("camp-slot-head");
    const wear = slot.getByTestId("equip-cosmetic-captain-hat");
    if ((await wear.count()) > 0) {
      expect((await wear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await wear.click();
    }
    await expect(slot.locator('[data-worn="true"]')).toContainText("Wearing this");
    // The ship scene shows the hat in the head spot (ADR 0018).
    await expect(child.getByTestId("scene-slot-head")).toHaveAttribute("data-worn", "true");
    await expect(child.getByTestId("scene-slot-head")).toHaveAccessibleName(/Head: Captain/);
    await child.reload();
    await expect(child.getByTestId("camp-slot-head").locator('[data-worn="true"]')).toBeVisible();

    await child.getByTestId("unequip-cosmetic-captain-hat").click();
    await expect(child.getByTestId("camp-slot-head").locator('[data-worn="true"]')).toHaveCount(0);
    await expect(child.getByTestId("scene-slot-head")).toHaveAttribute("data-worn", "false");
    expect(cspViolations).toEqual([]);
    await ctx.close();
  });

  test("child pages reject anonymous visitors", async ({ browser }) => {
    const ctx = await browser.newContext(ANONYMOUS);
    const anon = await ctx.newPage();
    for (const path of [
      "/child/port",
      "/child/port/quest-board",
      "/child/port/crew-camp",
      "/child/port/lighthouse",
      "/child/port/hidden-cove",
      "/child/port/dock",
    ]) {
      await anon.goto(path);
      await expect(anon).toHaveURL(/child\/sign-in/);
    }
    await ctx.close();
  });
});
