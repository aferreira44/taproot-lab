import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("accessibility and narrow layout", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("lab homepage has no axe violations", async ({ page }) => {
    await page.goto("/");

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("pipeline fits viewport width without document horizontal scroll", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("tab", { name: "Hex" }).click();
    await page
      .getByLabel(/hex entropy/i)
      .fill("00000000000000000000000000000000");

    await page.getByRole("button", { name: /pick a bit/i }).click();

    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("keyboard user can expand a pipeline card", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("tab", { name: "Hex" }).click();
    await page
      .getByLabel(/hex entropy/i)
      .fill("00000000000000000000000000000000");

    const expand = page
      .getByTestId("pipeline-card-entropy")
      .getByRole("button", { name: /steps & code/i });
    await expand.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("pipeline-card-drawer")).toBeVisible();
  });
});