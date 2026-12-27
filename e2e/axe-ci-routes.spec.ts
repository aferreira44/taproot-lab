import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { ciPublicRoutes } from "../src/ci-routes";

const colorSchemes = ["light", "dark"] as const;

test.describe("axe on all CI routes", () => {
  for (const route of ciPublicRoutes) {
    for (const scheme of colorSchemes) {
      test(`${route.id} (${route.path}) — ${scheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(route.path);
        await expect(
          page.getByRole("heading", { name: route.headingName }),
        ).toBeVisible();

        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();

        expect(
          results.violations,
          `axe violations on route=${route.id} path=${route.path} scheme=${scheme}`,
        ).toEqual([]);
      });
    }
  }
});
