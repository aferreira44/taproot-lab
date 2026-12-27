import { expect, test } from "@playwright/test";

test.describe("avalanche highlighting", () => {
  test("bit flip highlights downstream values", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Hex", exact: true }).click();
    await page
      .getByLabel(/hex entropy/i)
      .fill("00000000000000000000000000000000");

    const seedCard = page.getByTestId("pipeline-card-seed");
    const initialSeed = await seedCard
      .getByTestId("card-primary-value")
      .first()
      .innerText();

    await page.getByRole("button", { name: /flip 1 bit/i }).click();

    await expect(seedCard).not.toHaveText(initialSeed);
    await expect(seedCard.locator("mark")).not.toHaveCount(0);
  });

  test("random regenerate highlights downstream values", async ({ page }) => {
    await page.goto("/");

    const mnemonicCard = page.getByTestId("pipeline-card-mnemonic");
    const initialMnemonic = await mnemonicCard
      .getByTestId("card-primary-value")
      .first()
      .innerText();

    await page.getByRole("button", { name: "Regenerate" }).click();

    await expect(mnemonicCard).not.toHaveText(initialMnemonic);
    await expect(mnemonicCard.locator("mark")).not.toHaveCount(0);
  });

  test("passphrase change skips cards 1 and 2", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Hex", exact: true }).click();
    await page
      .getByLabel(/hex entropy/i)
      .fill("00000000000000000000000000000000");

    await page
      .getByLabel(/passphrase \(optional bip-39 extension\)/i)
      .fill("extra");

    await expect(
      page
        .getByTestId("pipeline-card-entropy")
        .getByTestId("card-avalanche-skipped"),
    ).toBeVisible();
    await expect(
      page
        .getByTestId("pipeline-card-mnemonic")
        .getByTestId("card-avalanche-skipped"),
    ).toBeVisible();
    await expect(
      page.getByTestId("pipeline-card-seed").locator("mark"),
    ).not.toHaveCount(0);
  });
});
