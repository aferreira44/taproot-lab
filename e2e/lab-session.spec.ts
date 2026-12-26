import { expect, test } from "@playwright/test";

const SAMPLE_HEX_128 = "000102030405060708090a0b0c0d0e0f";

test("lab entropy and passphrase survive a guide round-trip", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /^hex$/i }).click();
  await page.getByLabel(/hex entropy/i).fill(SAMPLE_HEX_128);
  await page.getByLabel(/passphrase \(optional bip-39 extension\)/i).fill(
    "round-trip-test",
  );

  await page.getByRole("link", { name: /taproot guide/i }).click();
  await expect(page).toHaveURL("/guide/taproot");

  await page.getByRole("link", { name: /^lab$/i }).click();
  await expect(page).toHaveURL("/");

  await expect(page.getByLabel(/hex entropy/i)).toHaveValue(SAMPLE_HEX_128);
  await expect(
    page.getByLabel(/passphrase \(optional bip-39 extension\)/i),
  ).toHaveValue(
    "round-trip-test",
  );
});