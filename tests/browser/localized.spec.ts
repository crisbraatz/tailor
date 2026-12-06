import { expect } from "@playwright/test";
import { test } from "./fixtures";

for (const [path, language] of [
  ["en", "en"],
  ["pt-br", "pt-BR"],
  ["es", "es"],
] as const) {
  for (const suffix of ["", "docs/"]) {
    test(`${path}/${suffix} renders a localized accessible page`, async ({
      page,
      scanAccessibility,
    }) => {
      const response = await page.goto(`/tailor/${path}/${suffix}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (suffix === "docs/") {
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          "Docs",
        );
        await expect(page.locator(".technical-index li a")).toHaveCount(10);
        const sections = await page
          .locator(".technical-article > [id]")
          .evaluateAll((elements) => elements.map((element) => element.id));
        expect(sections).toEqual([
          "installation",
          "terminal-commands",
          "automatic-updates",
          "ai-commands",
          "agent-roles",
          "skill-levels",
          "bundled-skills",
          "quality-and-memory",
          "open-source",
          "contribution",
        ]);
        const bundledLinks = await page
          .locator("#bundled-skills dd a")
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute("href")),
          );
        expect(bundledLinks).toEqual([
          "https://github.com/addyosmani/agent-skills",
          "https://devguide.owasp.org/",
          "https://github.com/trailofbits/skills",
          "https://github.com/anthropics/skills",
          "https://github.com/vercel-labs/agent-skills",
          "https://github.com/emilkowalski/skills",
          "https://github.com/addyosmani/web-quality-skills",
        ]);
        await expect(page.locator("#quality-and-memory dd a")).toHaveText([
          "OSV-Scanner",
          "Gitleaks",
        ]);
        await expect(page.locator("#ai-commands dt")).toHaveCount(10);
        await expect(page.locator("#terminal-commands dt")).toHaveCount(4);
        const updates = page.locator("#automatic-updates");
        await expect(updates.locator("dt code")).toHaveText([
          "tailor auto-update on",
          "tailor auto-update status",
          "tailor auto-update off",
        ]);
        const community = page.locator("#open-source");
        await expect(community).toContainText("ACCESSIBILITY.md");
        await expect(community).toContainText("CODEOWNERS");
        await expect(
          community.locator('a[href$="/main/core/open-source.md"]'),
        ).toBeVisible();
        await expect(
          page.locator('main a[href$="/main/CONTRIBUTING.md"]'),
        ).toBeVisible();
        await expect(
          page.locator('main a[href$="/main/LICENSE"]'),
        ).toBeVisible();
      }
      await scanAccessibility();
    });
  }
}

test("manual locale and theme choices survive navigation and revisits independently", async ({
  page,
  scanAccessibility,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/tailor/en/docs/");
  await page.getByRole("button", { name: /Theme/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByLabel(/Language/i)
    .filter({ visible: true })
    .click();
  await page.getByRole("link", { name: "Português (Brasil)" }).click();
  await expect(page).toHaveURL(/\/tailor\/pt-br\/docs\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/tailor/");
  await expect(page).toHaveURL(/\/tailor\/pt-br\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/tailor/es/docs/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await scanAccessibility();
});

test("the mobile language menu is keyboard operable with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/tailor/pt-br/");
  const mobileMenu = page.locator("details[data-mobile-menu]");
  const toggle = mobileMenu.locator("summary").first();
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(mobileMenu).toHaveAttribute("open", "");
  const menu = page.getByLabel(/Idioma/i).filter({ visible: true });
  await menu.focus();
  await page.keyboard.press("Enter");
  const destination = page.getByRole("link", { name: "Español" });
  await expect(destination).toBeVisible();
  await destination.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/tailor\/es\/$/);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("a restored page synchronizes its theme with the saved choice", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/tailor/en/");
  await expect(page.getByRole("button", { name: "Theme Light" })).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem("tailor.theme", "dark");
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    );
  });
  await expect(page.getByRole("button", { name: "Theme Dark" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
