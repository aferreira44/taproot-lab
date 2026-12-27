import { expect, test } from "@playwright/test";

import { ciPublicRoutes } from "../src/ci-routes";

test.describe("CI public route smoke", () => {
  for (const route of ciPublicRoutes) {
    test(`loads ${route.id} (${route.path})`, async ({ page }) => {
      await page.goto(route.path);
      await expect(
        page.getByRole("heading", { name: route.headingName }),
      ).toBeVisible();
    });
  }
});
