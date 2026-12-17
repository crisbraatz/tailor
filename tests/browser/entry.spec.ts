import { expect } from "@playwright/test";
import { test } from "./fixtures";

function holdSplashDelay() {
  const original = window.setTimeout.bind(window);
  const patched = (...args: Parameters<typeof original>) => {
    if (args[1] === 280) return 0;
    return original(...args);
  };
  Object.defineProperty(window, "setTimeout", { value: patched });
}

for (const [browserLanguage, destination] of [
  ["pt-PT", "pt-br"],
  ["es-MX", "es"],
  ["ja-JP", "en"],
] as const) {
  test(`entry resolves ${browserLanguage} to ${destination}`, async ({
    page,
  }) => {
    await page.addInitScript((language) => {
      Object.defineProperty(navigator, "languages", { value: [language] });
    }, browserLanguage);
    await page.goto("/tailor/");
    await expect(page).toHaveURL(new RegExp(`/tailor/${destination}/$`));
  });
}

test.describe("initial document", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the brand, direct language links, and OpenGraph social metadata before routing", async ({
    page,
    request,
  }) => {
    await page.goto("/tailor/");
    await expect(
      page.getByRole("img", { name: /Tailor/i }).first(),
    ).toBeVisible();
    await expect(page.getByRole("status")).toBeVisible();
    for (const path of ["en", "pt-br", "es"]) {
      await expect(
        page.locator(`noscript a[href="/tailor/${path}/"]`),
      ).toBeVisible();
    }
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "website",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://crisbraatz.github.io/tailor/og-image.png",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://crisbraatz.github.io/tailor/",
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(
      4,
    );
    const ogResponse = await request.get("/tailor/og-image.png");
    expect(ogResponse.status()).toBe(200);
  });
});

test("locale negotiation still works when storage is inaccessible", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Storage is disabled", "SecurityError");
      },
    });
    Object.defineProperty(navigator, "languages", {
      value: ["fr-FR", "es-AR"],
    });
  });
  await page.goto("/tailor/");
  await expect(page).toHaveURL(/\/tailor\/es\/$/);
});

test("entry shows only the brand and loader while detecting language and stays accessible", async ({
  page,
  scanAccessibility,
}) => {
  await page.addInitScript(holdSplashDelay);
  await page.goto("/tailor/");
  await expect(page.getByRole("img", { name: /Tailor/i })).toBeVisible();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.locator("a:visible")).toHaveCount(0);
  await scanAccessibility();
});

test("reduced-motion entry preserves the fragment without the splash delay", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "languages", { value: ["pt-BR"] });
  });
  await page.addInitScript(holdSplashDelay);
  await page.goto("/tailor/#install");
  await expect(page).toHaveURL(/\/tailor\/pt-br\/#install$/);
});
