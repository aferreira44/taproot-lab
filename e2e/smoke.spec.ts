import { expect, test } from "@playwright/test";

test("navigates between lab and reference client-side", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /taproot & descriptors lab/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: /^reference$/i }).click();
  await expect(page).toHaveURL("/reference");
  await expect(
    page.getByRole("heading", { name: /^reference$/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: /^lab$/i }).click();
  await expect(page).toHaveURL("/");
});

test("retired /guide URLs fall back like unknown paths", async ({ page }) => {
  await page.goto("/guide/taproot");
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", { name: /taproot & descriptors lab/i }),
  ).toBeVisible();

  await page.goto("/guide/descriptors");
  await expect(page).toHaveURL("/");
});
