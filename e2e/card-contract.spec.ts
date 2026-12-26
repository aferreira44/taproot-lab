import { expect, test } from "@playwright/test";

test.describe("card contract", () => {
  test("pipeline cards show at most two primary values and start collapsed", async ({ page }) => {
    await page.goto("/");

    const cards = page.getByTestId(/^pipeline-card-/);
    await expect(cards).toHaveCount(2);

    for (const card of await cards.all()) {
      await expect(card.getByTestId("card-primary-value")).toHaveCount(2);
      await expect(card.getByTestId("pipeline-card-drawer")).toHaveCount(0);
    }

    await expect(
      page.getByRole("button", { name: /steps & code/i }).first(),
    ).toHaveAttribute("aria-expanded", "false");
  });
});