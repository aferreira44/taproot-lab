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
  test("serves the lab and a guide with no external network requests", async ({ page, context }) => {
    test.setTimeout(60_000);
    const external: string[] = [];
    page.on("request", (request) => {
      if (isExternalRequest(request.url())) {
        external.push(request.url());
      }
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: /taproot & descriptors lab/i })).toBeVisible();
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
      .poll(async () => page.evaluate(() => navigator.serviceWorker.controller != null), {
        timeout: 30_000,
      })
      .toBe(true);

    await page.getByRole("link", { name: /taproot guide/i }).click();
    await expect(page.getByRole("heading", { name: /taproot guide/i })).toBeVisible();

    expect(external).toEqual([]);
    await context.setOffline(true);

    await page.goto("/guide/descriptors");
    await expect(page.getByRole("heading", { name: /descriptors guide/i })).toBeVisible();

    await page.goto("/");
    await expect(page.getByRole("heading", { name: /taproot & descriptors lab/i })).toBeVisible();
  });

  test("does not persist secrets in storage, cookies, or the URL", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /taproot & descriptors lab/i })).toBeVisible();

    await page.getByRole("link", { name: /taproot guide/i }).click();
    await page.getByRole("link", { name: /^lab$/i }).click();

    const storage = await page.evaluate(() => ({
      localStorageLength: localStorage.length,
      sessionStorageLength: sessionStorage.length,
      cookie: document.cookie,
      search: window.location.search,
      hash: window.location.hash,
    }));

    expect(storage.localStorageLength).toBe(0);
    expect(storage.sessionStorageLength).toBe(0);
    expect(storage.cookie).toBe("");
    expect(storage.search).toBe("");
    expect(storage.hash).toBe("");
  });
});