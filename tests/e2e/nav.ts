import type { Page } from "@playwright/test";

/**
 * The child navigation is a bottom bar with a "More" menu on small screens and a full side menu on
 * large ones. These helpers let a spec work on both without knowing which layout it got.
 */
export async function openChildMore(page: Page): Promise<void> {
  const more = page.getByRole("button", { name: "More" });
  if (await more.isVisible()) await more.click();
}

/** Click a child-navigation link by its exact label, opening "More" first on small screens. */
export async function clickChildNav(page: Page, label: string): Promise<void> {
  const nav = page.getByTestId("child-nav");
  const link = nav.getByRole("link", { name: label, exact: true });
  if (!(await link.isVisible())) await openChildMore(page);
  await page.getByTestId("child-nav").getByRole("link", { name: label, exact: true }).click();
}
