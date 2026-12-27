import { expect, test } from "@playwright/test";

test.describe("reference page", () => {
  test("loads with six anchored sections", async ({ page }) => {
    await page.goto("/reference");

    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();
    await expect(page.getByTestId("flow-diagram-pipeline-overview")).toBeVisible();
    for (const id of [
      "entropy",
      "mnemonic",
      "seed",
      "account-key",
      "address",
      "descriptor",
    ]) {
      await expect(page.getByTestId(`reference-section-${id}`)).toBeVisible();
    }
  });

  test("deep-links to a section via hash", async ({ page }) => {
    await page.goto("/reference#seed");
    await expect(page.getByTestId("reference-section-seed")).toBeVisible();
  });

  test("overview shows Address and Descriptor branching from Account Key", async ({
    page,
  }) => {
    await page.goto("/reference");
    const diagram = page.getByTestId("flow-diagram-pipeline-overview");
    await expect(diagram.getByText("Account Key", { exact: true })).toBeVisible();
    await expect(diagram.getByText("Address", { exact: true })).toBeVisible();
    await expect(diagram.getByText("Descriptor", { exact: true })).toBeVisible();

    const alt = diagram.locator("figcaption");
    await expect(alt).toContainText(/Account Key → Address/);
    await expect(alt).toContainText(/Account Key → Descriptor/);
  });

  test("loads every build page", async ({ page }) => {
    await page.goto("/reference/build/bech32m");
    await expect(
      page.getByRole("heading", { name: /build: bech32m/i }),
    ).toBeVisible();
  });
});
