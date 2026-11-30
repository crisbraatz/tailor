import { expect } from "@playwright/test";
import { test } from "./fixtures";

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

  test("shows the brand and direct language links before routing", async ({
    page,
  }) => {
    await page.goto("/tailor/");
    await expect(
      page.getByRole("img", { name: /Tailor/i }).first(),
    ).toBeVisible();
    await expect(page.getByRole("progressbar")).toBeVisible();
    for (const path of ["en", "pt-br", "es"]) {
      await expect(page.locator(`a[href="/tailor/${path}/"]`)).toBeVisible();
    }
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

test("entry is accessible while language navigation awaits the next paint", async ({
  page,
  scanAccessibility,
}) => {
  await page.addInitScript(() => {
    const frame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = () => {
      window.requestAnimationFrame = frame;
      return 0;
    };
  });
  await page.goto("/tailor/");
  await expect(page.getByRole("progressbar")).toBeVisible();
  await scanAccessibility();
});
