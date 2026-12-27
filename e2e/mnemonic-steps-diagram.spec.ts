import { expect, test } from "@playwright/test";

const ABANDON_ENTROPY = "00000000000000000000000000000000";
const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

test("mnemonic steps diagram matches card entropy source and mnemonic output", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Hex", exact: true }).click();
  await page.getByLabel(/hex entropy/i).fill(ABANDON_ENTROPY);

  const mnemonicCard = page.getByTestId("pipeline-card-mnemonic");
  await expect(
    mnemonicCard.getByTestId("card-primary-value").first(),
  ).toContainText(ABANDON_MNEMONIC);

  await mnemonicCard.getByRole("button", { name: /steps & code/i }).click();

  const diagram = mnemonicCard.getByTestId("flow-diagram-mnemonic-steps");
  await expect(diagram).toBeVisible();

  const sourceBox = diagram
    .locator("[data-box-kind]")
    .filter({ hasText: "Source" })
    .first()
    .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
  await expect(
    sourceBox.getByText("From Card 1: entropy", { exact: true }),
  ).toBeVisible();
  await expect(sourceBox.getByText(ABANDON_ENTROPY)).toBeVisible();

  const mnemonicBox = diagram
    .getByText("Mnemonic", { exact: true })
    .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
  await mnemonicBox.getByRole("button", { name: /^expand$/i }).click();
  await expect(mnemonicBox.getByText(ABANDON_MNEMONIC)).toBeVisible();
});
