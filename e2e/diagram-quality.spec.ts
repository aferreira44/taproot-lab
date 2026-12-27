import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD_TEST_IDS = [
  "pipeline-card-entropy",
  "pipeline-card-mnemonic",
  "pipeline-card-seed",
  "pipeline-card-account-key",
  "pipeline-card-address",
  "pipeline-card-descriptor",
] as const;

async function assertNoHorizontalOverflow(
  page: import("@playwright/test").Page,
) {
  const overflows = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth > doc.clientWidth + 1;
  });
  expect(overflows).toBe(false);
}

test.describe("diagram quality pass", () => {
  test("no horizontal overflow at 320px with steps open on every card, light and dark", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/");

    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");

      for (const cardId of CARD_TEST_IDS) {
        const card = page.getByTestId(cardId);
        await card.getByRole("button", { name: /steps & code/i }).click();
        await expect(card.getByTestId("pipeline-card-drawer")).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await card.getByRole("button", { name: /steps & code/i }).click();
      }
    }
  });

  test("passes axe on / with every card steps open", async ({ page }) => {
    await page.goto("/");

    for (const cardId of CARD_TEST_IDS) {
      const card = page.getByTestId(cardId);
      await card.getByRole("button", { name: /steps & code/i }).click();
      await expect(
        card.locator("[data-testid^='flow-diagram-']"),
      ).toBeVisible();
    }

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test("keyboard can focus expand, copy, and reveal in diagrams", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Hex", exact: true }).click();
    await page
      .getByLabel(/hex entropy/i)
      .fill("00000000000000000000000000000000");

    const seedCard = page.getByTestId("pipeline-card-seed");
    await seedCard.getByRole("button", { name: /steps & code/i }).click();
    const seedDiagram = seedCard.getByTestId("flow-diagram-seed-steps");

    const expand = seedDiagram
      .getByRole("button", { name: /^expand$/i })
      .first();
    await expand.focus();
    await expect(expand).toBeFocused();

    const copy = seedDiagram.getByRole("button", { name: /^copy$/i }).first();
    await copy.focus();
    await expect(copy).toBeFocused();

    const accountCard = page.getByTestId("pipeline-card-account-key");
    await accountCard.getByRole("button", { name: /steps & code/i }).click();
    const accountDiagram = accountCard.getByTestId(
      "flow-diagram-account-key-steps",
    );
    const reveal = accountDiagram.getByRole("button", { name: /^reveal$/i });
    await reveal.focus();
    await expect(reveal).toBeFocused();
  });
});
