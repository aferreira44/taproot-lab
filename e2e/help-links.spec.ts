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

    const expanders = page.getByRole("button", { name: /steps & code/i });
    const expanderCount = await expanders.count();
    for (let i = 0; i < expanderCount; i++) {
      await expanders.nth(i).click();
    }

    const hrefs = await page
      .locator('a[href*="/reference"]')
      .evaluateAll((anchors) =>
        anchors
          .map((anchor) => anchor.getAttribute("href"))
          .filter((href): href is string => Boolean(href)),
      );

    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.some((href) => href.includes("/guide/"))).toBe(false);

    for (const href of hrefs) {
      await page.goto(href);
      if (href.includes("#")) {
        const hash = href.split("#")[1];
        expect(hash, `malformed reference link ${href}`).toBeTruthy();
        await expect(page.locator(`#${hash}`)).toBeVisible();
      } else {
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      }
    }
  });
});
