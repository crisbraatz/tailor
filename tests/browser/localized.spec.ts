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
        await expect(page.locator(".docs-version-pill")).toContainText(
          "v2.0.0",
        );
        await expect(page.locator(".technical-index li a")).toHaveCount(18);
        await expect(
          page.locator('.technical-index a[data-docs-link="installation"]'),
        ).toHaveAttribute("aria-current", "location");
        const sections = await page
          .locator(".technical-article > [id]")
          .evaluateAll((elements) => elements.map((element) => element.id));
        expect(sections).toEqual([
          "installation",
          "quickstart",
          "terminal-commands",
          "automatic-updates",
          "compatibility",
          "ai-commands",
          "preferences",
          "agent-roles",
          "acceptance",
          "project-memory",
          "skill-levels",
          "bundled-skills",
          "integrations",
          "quality-and-memory",
          "delivery",
          "troubleshooting",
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
          "https://github.com/vercel-labs/web-interface-guidelines",
          "https://github.com/emilkowalski/skills",
          "https://github.com/addyosmani/web-quality-skills",
          "https://github.com/GoogleChrome/modern-web-guidance",
        ]);
        await expect(page.locator("#quality-and-memory dd a")).toHaveText([
          "OSV-Scanner",
          "Gitleaks",
        ]);
        await expect(page.locator("#ai-commands dt")).toHaveCount(10);
        await expect(page.locator("#terminal-commands dt")).toHaveCount(3);
        await expect(page.locator("#installation")).toContainText(
          "Node.js LTS",
        );
        await expect(page.locator("#ai-commands")).toContainText(
          "tailor-preferences",
        );
        await expect(page.locator("#automatic-updates")).toContainText("24");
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

for (const [path, headline, menuName, hooks] of [
  [
    "en",
    "Stop guessing with AI. Ship software made to measure.",
    "Menu",
    ["Why Tailor", "How it works", "Skills"],
  ],
  [
    "pt-br",
    "Sua IA para de chutar. E entrega software sob medida.",
    "Menu",
    ["Por que usar", "Como funciona", "Skills"],
  ],
  [
    "es",
    "Tu IA deja de adivinar. Y entrega software a medida.",
    "Menú",
    ["Por qué usarlo", "Cómo funciona", "Skills"],
  ],
] as const) {
  test(`the ${path} home connects the hero, flip cards, workflow, skills, and FAQ`, async ({
    page,
    scanAccessibility,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto(`/tailor/${path}/`);
    const hero = page.locator(".hero");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(headline);
    await expect(hero.getByRole("tablist")).toHaveCount(0);
    await expect(hero.getByRole("img", { name: "OpenCode" })).toBeVisible();
    await expect(page.locator("main")).not.toContainText("2.0");
    await expect(page.locator("#why [data-flip-card]")).toHaveCount(6);
    await expect(page.locator("#demo [data-demo-select] option")).toHaveCount(
      10,
    );
    await expect(
      page.locator("#process [data-process-select] option"),
    ).toHaveCount(10);
    await expect(page.locator("#skills [data-flip-card]")).toHaveCount(4);
    await expect(page.locator(".faq-list details")).toHaveCount(7);

    const firstFaq = page.locator(".faq-list details").first();
    const secondFaq = page.locator(".faq-list details").nth(1);
    await firstFaq.locator("summary").click();
    await expect(firstFaq).toHaveAttribute("open", "");
    await secondFaq.locator("summary").click();
    await expect(secondFaq).toHaveAttribute("open", "");
    await expect(firstFaq).not.toHaveAttribute("open", "");
    await expect(page.locator(".faq-list details[open]")).toHaveCount(1);
    await secondFaq.locator("summary").click();

    const firstWhyCard = page.locator("#why [data-flip-card]").first();
    const secondWhyCard = page.locator("#why [data-flip-card]").nth(1);
    await firstWhyCard.locator("[data-flip-open]").click();
    await expect(firstWhyCard).toHaveAttribute("data-flipped", "");
    await expect(firstWhyCard.locator("[data-flip-close]")).toBeFocused();
    await secondWhyCard.locator("[data-flip-open]").click();
    await expect(secondWhyCard).toHaveAttribute("data-flipped", "");
    await expect(firstWhyCard).not.toHaveAttribute("data-flipped", "");
    await expect(page.locator("[data-flip-card][data-flipped]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(secondWhyCard).not.toHaveAttribute("data-flipped", "");
    await expect(secondWhyCard.locator("[data-flip-open]")).toBeFocused();

    const firstArchCard = page.locator("#skills [data-flip-card]").first();
    await firstArchCard.locator("[data-flip-open]").click();
    await expect(firstArchCard).toHaveAttribute("data-flipped", "");
    await expect(page.locator("[data-flip-card][data-flipped]")).toHaveCount(1);
    await firstArchCard.locator("[data-flip-close]").click();
    await expect(firstArchCard).not.toHaveAttribute("data-flipped", "");

    for (const [section, label] of [
      ["why", hooks[0]],
      ["process", hooks[1]],
      ["skills", hooks[2]],
    ] as const) {
      await page.getByLabel(menuName, { exact: true }).click();
      const link = page
        .locator(".mobile-links")
        .getByRole("link", { name: label, exact: true });
      await expect(link).toHaveAttribute("href", `/tailor/${path}/#${section}`);
      await link.click();
      await expect(page.locator(`#${section} h2`).first()).toBeInViewport();
    }
    await scanAccessibility();
  });
}

test("home flip cards and vertical workflow seams animate on scroll with a static reduced-motion state", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/tailor/en/");
  const firstWhyCard = page.locator("#why [data-flip-card]").first();
  await firstWhyCard.scrollIntoViewIfNeeded();
  await expect(firstWhyCard).toHaveCSS("animation-name", "home-reveal");

  for (const scenario of ["scaffold", "feature"]) {
    await page.locator("#process [data-process-select]").selectOption(scenario);
    const step = page
      .locator(`[data-process-panel="${scenario}"] .flow-step`)
      .first();
    await step.scrollIntoViewIfNeeded();
    await expect(step).toHaveCSS("animation-name", "home-reveal");
    const rail = step.locator(".flow-rail");
    await expect
      .poll(() =>
        rail.evaluate(
          (element) => getComputedStyle(element, "::after").animationName,
        ),
      )
      .toBe("home-stitch");
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  const visibleStep = page.locator(".flow-step:visible").first();
  await expect(visibleStep).toHaveCSS("animation-name", "none");
  expect(
    await visibleStep
      .locator(".flow-rail")
      .evaluate(
        (element) => getComputedStyle(element, "::after").animationName,
      ),
  ).toBe("none");
});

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

test("the Docs sidebar highlights the active section while scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/pt-br/docs/");
  const installLink = page.locator(
    '.technical-index a[data-docs-link="installation"]',
  );
  const acceptanceLink = page.locator(
    '.technical-index a[data-docs-link="acceptance"]',
  );
  await expect(installLink).toHaveAttribute("data-active", "");
  await page.locator("#acceptance").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const target = document.querySelector("#acceptance");
    if (!target) return;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - 90,
      behavior: "instant",
    });
  });
  await expect(acceptanceLink).toHaveAttribute("data-active", "");
  await expect(acceptanceLink).toHaveAttribute("aria-current", "location");
  await expect(installLink).not.toHaveAttribute("data-active", "");
});

test("the mobile Docs index opens on demand and navigates to a technical section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tailor/pt-br/docs/");
  const contents = page.getByRole("navigation", { name: "Nesta página" });
  const destination = contents.getByRole("link", {
    name: "Critérios de aceite e evidências",
  });
  await expect(destination).toHaveCount(0);
  await contents.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(destination).toBeVisible();
  await destination.click();
  await expect(page).toHaveURL(/#acceptance$/);
  await expect(page.locator("#acceptance h2")).toBeInViewport();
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

test("the promo video swaps between localized 16:9 desktop and 4:5 mobile assets with WebVTT captions", async ({
  page,
  scanAccessibility,
}) => {
  for (const [path, tag, srclang] of [
    ["en", "en", "en"],
    ["pt-br", "ptbr", "pt-BR"],
    ["es", "es", "es"],
  ] as const) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/tailor/${path}/`);
    const video = page.locator("#video video[data-promo-video]");
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute(
      "src",
      `/tailor/video/tailor-promo-${tag}-16x9.mp4`,
    );
    await expect(video).toHaveAttribute(
      "poster",
      `/tailor/video/tailor-cover-${tag}-16x9.png`,
    );
    const track = video.locator('track[kind="captions"]');
    await expect(track).toHaveAttribute(
      "src",
      `/tailor/video/tailor-promo-${tag}.vtt`,
    );
    await expect(track).toHaveAttribute("srclang", srclang);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(video).toHaveAttribute(
      "src",
      `/tailor/video/tailor-promo-${tag}-4x5.mp4`,
    );
    await expect(video).toHaveAttribute(
      "poster",
      `/tailor/video/tailor-cover-${tag}-4x5.png`,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await scanAccessibility();
  }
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
