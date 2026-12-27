import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("home accessibility", () => {
  test("has no horizontal overflow on a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeVisible();

    const overflows = await page.evaluate(() => {
      const doc = document.documentElement;
      return doc.scrollWidth > doc.clientWidth + 1;
    });
    expect(overflows).toBe(false);
  });

  test("passes axe on /", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("pipeline-card-entropy")).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test("keyboard can expand pipeline card and operate copy", async ({
    page,
  }) => {
    await page.goto("/");

    const expand = page.getByRole("button", { name: /steps & code/i }).first();
    await expand.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByTestId("pipeline-card-drawer").first(),
    ).toBeVisible();

    const copy = page.getByRole("button", {
      name: /copy 1\. entropy values/i,
    });
    await copy.focus();
    await expect(copy).toBeFocused();
    await page.keyboard.press("Enter");
  });
});
