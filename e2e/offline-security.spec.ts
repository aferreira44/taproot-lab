import { expect, test } from "@playwright/test";

const SELF_HOST = "127.0.0.1";

function isExternalRequest(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return parsed.hostname !== SELF_HOST;
  } catch {
    return false;
  }
}

test.describe("offline and network boundary", () => {
  test("serves the lab and the reference with no external network requests", async ({
    page,
    context,
  }) => {
    test.setTimeout(60_000);
    const external: string[] = [];
    page.on("request", (request) => {
      if (isExternalRequest(request.url())) {
        external.push(request.url());
      }
    });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeVisible();
    await expect
      .poll(
        async () =>
          page.evaluate(async () => {
            let registration = await navigator.serviceWorker.getRegistration();
            if (!registration) {
              registration = await navigator.serviceWorker.register("/sw.js");
            }
            await navigator.serviceWorker.ready;
            return registration.active?.state === "activated";
          }),
        { timeout: 45_000 },
      )
      .toBe(true);

    await page.reload();
    await expect
      .poll(
        async () =>
          page.evaluate(() => navigator.serviceWorker.controller != null),
        {
          timeout: 30_000,
        },
      )
      .toBe(true);

    await page.getByRole("link", { name: /^reference$/i }).click();
    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();

    expect(external).toEqual([]);
    await context.setOffline(true);

    await page.goto("/reference");
    await expect(
      page.getByRole("heading", { name: /^reference$/i }),
    ).toBeVisible();

    await page.goto("/reference/build/bip32");
    await expect(
      page.getByRole("heading", { name: /build: bip32/i }),
    ).toBeVisible();

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeVisible();
  });

  test("does not persist secrets in storage, cookies, or the URL", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Hex", exact: true }).click();
    await page
      .getByLabel(/hex entropy/i)
      .fill("00000000000000000000000000000000");
    await page
      .getByLabel(/passphrase \(optional bip-39 extension\)/i)
      .fill("tutorial-secret");

    await page.getByRole("link", { name: /^reference$/i }).click();
    await page.getByRole("link", { name: /^lab$/i }).click();

    const storage = await page.evaluate(async () => {
      const dbNames =
        typeof indexedDB.databases === "function"
          ? await indexedDB.databases()
          : [];
      return {
        localStorageLength: localStorage.length,
        sessionStorageLength: sessionStorage.length,
        indexedDbCount: dbNames.length,
        cookie: document.cookie,
        search: window.location.search,
        hash: window.location.hash,
        bodyText: document.body.innerText,
      };
    });

    expect(storage.localStorageLength).toBe(0);
    expect(storage.sessionStorageLength).toBe(0);
    expect(storage.indexedDbCount).toBe(0);
    expect(storage.cookie).toBe("");
    expect(storage.search).toBe("");
    expect(storage.hash).toBe("");
    expect(storage.bodyText).not.toContain("tutorial-secret");
  });
});
