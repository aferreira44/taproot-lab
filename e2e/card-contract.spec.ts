import { expect, test } from "@playwright/test";

test.describe("card contract", () => {
  test("pipeline cards show at most two primary values and start collapsed", async ({
    page,
  }) => {
    await page.goto("/");

    const cards = page.getByTestId(/^pipeline-card-/);
    await expect(cards.first()).toBeVisible();
    await expect(page.getByTestId("pipeline-card-address")).toBeVisible();
    await expect(page.getByTestId("pipeline-card-descriptor")).toBeVisible();
    await expect(cards).toHaveCount(6);

    for (const card of await cards.all()) {
      await expect(card.getByTestId("card-primary-value")).toHaveCount(2);
      await expect(card.getByTestId("pipeline-card-drawer")).toHaveCount(0);
    }

    await expect(
      page.getByRole("button", { name: /steps & code/i }).first(),
    ).toHaveAttribute("aria-expanded", "false");
  });
});
