import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

async function assertNoHorizontalOverflow(
  page: import("@playwright/test").Page,
) {
  const overflows = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth > doc.clientWidth + 1;
  });
  expect(overflows).toBe(false);
}

test.describe("reference quality", () => {
  test("reference is readable at narrow width in light and dark", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });

    await page.goto("/reference");
    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /^entropy$/i })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/reference");
    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });

  test("passes axe on /reference", async ({ page }) => {
    await page.goto("/reference");
    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test("keyboard can focus help links, index anchors, and Steps rows", async ({
    page,
  }) => {
    await page.goto("/");

    const help = page.getByRole("link", { name: "Help: entropy source" });
    await help.focus();
    await expect(help).toBeFocused();

    await page
      .getByRole("button", { name: /steps & code/i })
      .first()
      .click();
    const learnMore = page.getByRole("link", { name: /learn more/i }).first();
    await learnMore.focus();
    await expect(learnMore).toBeFocused();

    await page.goto("/reference");
    const entropyIndex = page.getByRole("link", { name: /^entropy$/i });
    await entropyIndex.focus();
    await expect(entropyIndex).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("reference-section-entropy")).toBeVisible();
  });

  test("build pages load", async ({ page }) => {
    for (const path of [
      "/reference/build/bip32",
      "/reference/build/bech32m",
      "/reference/build/taproot-tweak",
      "/reference/build/descriptor-checksum",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
});
