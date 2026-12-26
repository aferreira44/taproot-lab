import { expect, test } from "@playwright/test";

test("navigates between lab and concept guides client-side", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /taproot & descriptors lab/i })).toBeVisible();

  await page.getByRole("link", { name: /taproot guide/i }).click();
  await expect(page).toHaveURL("/guide/taproot");
  await expect(page.getByRole("heading", { name: /taproot guide/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /schnorr signatures/i })).toBeVisible();

  await page.getByRole("link", { name: /descriptors guide/i }).click();
  await expect(page).toHaveURL("/guide/descriptors");
  await expect(page.getByRole("heading", { name: /descriptors guide/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /why a bare xpub fails/i })).toBeVisible();

  await page.getByRole("link", { name: /^lab$/i }).click();
  await expect(page).toHaveURL("/");
});