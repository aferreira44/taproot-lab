import { expect, test } from "@playwright/test";

test.describe("help links to /reference", () => {
  test("every in-app /reference# link targets an existing anchor", async ({ page }) => {
    await page.goto("/");

    const hrefs = await page.locator('a[href*="/reference#"]').evaluateAll((anchors) =>
      anchors.map((anchor) => anchor.getAttribute("href")).filter(Boolean),
    );

    for (const href of hrefs) {
      const hash = href!.split("#")[1];
      expect(hash, `malformed reference link ${href}`).toBeTruthy();
      await page.goto(href!);
      await expect(page.getByTestId(`reference-section-${hash}`)).toBeVisible();
    }
  });
});