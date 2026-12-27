import { expect, test } from "@playwright/test";

const ABANDON_ENTROPY = "00000000000000000000000000000000";
const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const ABANDON_SEED_HEX =
  "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4";
const ABANDON_ACCOUNT_XPUB =
  "xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ";
const BIP86_ADDRESS =
  "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr";
const ABANDON_DESCRIPTOR =
  "tr([73c5da0a/86h/0h/0h]xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ/0/*)#se42yddx";

async function abandonHexPipeline(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Hex", exact: true }).click();
  await page.getByLabel(/hex entropy/i).fill(ABANDON_ENTROPY);
}

test.describe("steps flow diagrams for remaining cards", () => {
  test("entropy diagram shows source and session hex", async ({ page }) => {
    await abandonHexPipeline(page);

    const card = page.getByTestId("pipeline-card-entropy");

    await card.getByRole("button", { name: /steps & code/i }).click();

    const diagram = card.getByTestId("flow-diagram-entropy-steps");
    await expect(diagram).toBeVisible();

    const sourceBox = diagram
      .locator("[data-box-kind]")
      .filter({ hasText: "Source" })
      .first()
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await expect(sourceBox.getByText("Entropy source", { exact: true })).toBeVisible();
    await expect(sourceBox.getByText("Hex", { exact: true })).toBeVisible();

    const hexBox = diagram
      .locator("p.text-sm.font-semibold")
      .filter({ hasText: /^hex$/ })
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await expect(hexBox.getByText(ABANDON_ENTROPY)).toBeVisible();
  });

  test("seed diagram shows mnemonic source, passphrase before PBKDF2, and seed hex", async ({
    page,
  }) => {
    await abandonHexPipeline(page);

    const card = page.getByTestId("pipeline-card-seed");

    await card.getByRole("button", { name: /steps & code/i }).click();

    const diagram = card.getByTestId("flow-diagram-seed-steps");
    await expect(diagram).toBeVisible();

    await expect(
      diagram.getByText("From Card 2: mnemonic", { exact: true }),
    ).toBeVisible();

    const passphraseBox = diagram
      .getByText("passphrase", { exact: true })
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await expect(passphraseBox).toBeVisible();

    const pbkdf2 = diagram.getByText("PBKDF2-HMAC-SHA512", { exact: true });
    await expect(pbkdf2).toBeVisible();

    const order = await diagram.evaluate((root) => {
      const text = root.innerText;
      return {
        passphrase: text.indexOf("passphrase"),
        pbkdf2: text.indexOf("PBKDF2-HMAC-SHA512"),
        seedHex: text.indexOf("seedHex"),
      };
    });
    expect(order.passphrase).toBeGreaterThan(-1);
    expect(order.passphrase).toBeLessThan(order.pbkdf2);
    expect(order.pbkdf2).toBeLessThan(order.seedHex);

    const seedBox = diagram
      .locator("p.text-sm.font-semibold")
      .filter({ hasText: /^seedHex$/ })
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await seedBox.getByRole("button", { name: /^expand$/i }).click();
    await expect(seedBox.getByText(ABANDON_SEED_HEX)).toBeVisible();
  });

  test("account key diagram hides xprv until reveal", async ({ page }) => {
    await abandonHexPipeline(page);

    const card = page.getByTestId("pipeline-card-account-key");

    await card.getByRole("button", { name: /steps & code/i }).click();

    const diagram = card.getByTestId("flow-diagram-account-key-steps");
    await expect(diagram).toBeVisible();

    await expect(diagram.getByText("From Card 3: seed", { exact: true })).toBeVisible();
    await expect(diagram.getByText("Hidden — reveal to inspect.")).toBeVisible();

    await diagram.getByRole("button", { name: /^reveal$/i }).click();

    await expect(
      diagram.locator("p.text-sm.font-semibold").filter({ hasText: /^accountXprv$/ }),
    ).toBeVisible();
    const xpubBox = diagram
      .locator("p.text-sm.font-semibold")
      .filter({ hasText: /^accountXpub$/ })
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await xpubBox.getByRole("button", { name: /^expand$/i }).click();
    await expect(xpubBox.getByText(ABANDON_ACCOUNT_XPUB)).toBeVisible();
  });

  test("address diagram links from account key to bech32 address", async ({ page }) => {
    await abandonHexPipeline(page);

    const card = page.getByTestId("pipeline-card-address");
    await expect(card.getByText(BIP86_ADDRESS)).toBeVisible();

    await card.getByRole("button", { name: /steps & code/i }).click();

    const diagram = card.getByTestId("flow-diagram-address-steps");
    await expect(diagram).toBeVisible();

    await expect(diagram.getByText("From Card 4: account key", { exact: true })).toBeVisible();
    const addressBox = diagram
      .locator("p.text-sm.font-semibold")
      .filter({ hasText: /^address$/ })
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await expect(addressBox).toBeVisible();
    await addressBox.getByRole("button", { name: /^expand$/i }).click();
    await expect(addressBox.getByText(BIP86_ADDRESS)).toBeVisible();
  });

  test("descriptor diagram comes from account key, not address", async ({ page }) => {
    await abandonHexPipeline(page);

    const card = page.getByTestId("pipeline-card-descriptor");

    await card.getByRole("button", { name: /steps & code/i }).click();

    const diagram = card.getByTestId("flow-diagram-descriptor-steps");
    await expect(diagram).toBeVisible();

    await expect(diagram.getByText("From Card 4: account key", { exact: true })).toBeVisible();
    await expect(diagram.getByText("From Card 5", { exact: false })).toHaveCount(0);
    await expect(diagram.getByText(BIP86_ADDRESS)).toHaveCount(0);

    const descriptorBox = diagram
      .locator("p.text-sm.font-semibold")
      .filter({ hasText: /^descriptor$/ })
      .locator("xpath=ancestor::div[contains(@class,'rounded-lg')][1]");
    await descriptorBox.getByRole("button", { name: /^expand$/i }).click();
    await expect(descriptorBox.getByText(ABANDON_DESCRIPTOR)).toBeVisible();
  });
});