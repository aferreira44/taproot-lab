import { expect, test } from "@playwright/test";

const BIP86_ADDRESS =
  "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr";

test("abandon entropy shows the BIP-86 receive address at 0/0", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Hex", exact: true }).click();
  await page
    .getByLabel(/hex entropy/i)
    .fill("00000000000000000000000000000000");

  const addressCard = page.getByTestId("pipeline-card-address");
  await expect(addressCard).toBeVisible();
  await expect(addressCard.getByText(BIP86_ADDRESS)).toBeVisible();
});
