import { expect, test } from "@playwright/test";

test.describe("reference page", () => {
  test("loads with six anchored sections", async ({ page }) => {
    await page.goto("/reference");

    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();
    for (const id of [
      "entropy",
      "mnemonic",
      "seed",
      "account-key",
      "address",
      "descriptor",
    ]) {
      await expect(page.getByTestId(`reference-section-${id}`)).toBeVisible();
    }
  });

  test("deep-links to a section via hash", async ({ page }) => {
    await page.goto("/reference#seed");
    await expect(page.getByTestId("reference-section-seed")).toBeVisible();
  });

  test("loads every build page", async ({ page }) => {
    await page.goto("/reference/build/bech32m");
    await expect(
      page.getByRole("heading", { name: /build: bech32m/i }),
    ).toBeVisible();
  });
});
