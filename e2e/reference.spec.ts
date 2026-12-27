import { expect, test } from "@playwright/test";

import { abandonMnemonicChecksumVector } from "crypto/reference-content-vectors";

test.describe("reference page", () => {
  test("loads with six anchored sections", async ({ page }) => {
    await page.goto("/reference");

    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();
    await expect(
      page.getByTestId("flow-diagram-pipeline-overview"),
    ).toBeVisible();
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
    await expect(
      diagram.getByText("Account Key", { exact: true }),
    ).toBeVisible();
    await expect(diagram.getByText("Address", { exact: true })).toBeVisible();
    await expect(
      diagram.getByText("Descriptor", { exact: true }),
    ).toBeVisible();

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

  test("section diagrams show abandon…about worked-example values", async ({
    page,
  }) => {
    await page.goto("/reference");

    const cases: { diagramId: string; fragment: string }[] = [
      {
        diagramId: "entropy-transformation",
        fragment: "00000000000000000000000000000000",
      },
      { diagramId: "mnemonic-transformation", fragment: "abandon" },
      {
        diagramId: "seed-transformation",
        fragment: "5eb00bbddcf069084889",
      },
      { diagramId: "account-key-transformation", fragment: "73c5da0a" },
      {
        diagramId: "address-transformation",
        fragment: "bc1p5cyxnuxmeuwuvkwf",
      },
      {
        diagramId: "descriptor-transformation",
        fragment: "#se42yddx",
      },
      {
        diagramId: "mnemonic-checksum",
        fragment: abandonMnemonicChecksumVector.expected.checksumBits,
      },
      {
        diagramId: "address-tweak",
        fragment: "2ca01ed85cf6b6526f73",
      },
      {
        diagramId: "address-bech32m",
        fragment: "bc1p5cyxnuxmeuwuvkwf",
      },
    ];

    for (const { diagramId, fragment } of cases) {
      const diagram = page.getByTestId(`flow-diagram-${diagramId}`);
      await expect(diagram).toBeVisible();
      await expect(diagram).toContainText(fragment);
    }
  });
});
