import { expect, test } from "@playwright/test";

test.describe("help links to /reference", () => {
  test("every in-app /reference# link targets an existing anchor", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("link", { name: "Help: entropy source" }),
    ).toHaveAttribute("href", "/reference#entropy");
    await expect(
      page.getByRole("link", { name: "Help: entropy length" }),
    ).toHaveAttribute("href", "/reference#entropy");
    await expect(
      page.getByRole("link", { name: "Help: flip 1 bit" }),
    ).toHaveAttribute("href", "/reference#entropy-avalanche");
    await expect(
      page.getByRole("link", { name: "Help: passphrase" }),
    ).toHaveAttribute("href", "/reference#seed-passphrase");

    const hrefs = await page
      .locator('a[href*="/reference#"]')
      .evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href")).filter(Boolean),
      );

    for (const href of hrefs) {
      const hash = href!.split("#")[1];
      expect(hash, `malformed reference link ${href}`).toBeTruthy();
      await page.goto(href!);
      await expect(page.locator(`#${hash}`)).toBeVisible();
    }
  });
});
