import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const origin = "https://crisbraatz.github.io";
const languages = ["en", "pt-BR", "es"];
const routes = [
  "/tailor/",
  ...languages.flatMap((language) =>
    ["", "docs/"].map(
      (suffix) => `/tailor/${language.toLowerCase()}/${suffix}`,
    ),
  ),
];

function readGit(...args: string[]) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function readMetadata(page: Page) {
  return page.evaluate(() => {
    const content = (name: string) =>
      document.querySelector<HTMLMetaElement>(
        `meta[name="${name}"],meta[property="${name}"]`,
      )?.content;
    return {
      title: document.title,
      description: content("description"),
      canonical: document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
      )?.href,
      ogUrl: content("og:url"),
      ogTitle: content("og:title"),
      twitterTitle: content("twitter:title"),
      ogDescription: content("og:description"),
      twitterDescription: content("twitter:description"),
      image: content("og:image"),
      twitterImage: content("twitter:image"),
      card: content("twitter:card"),
      alternates: Object.fromEntries(
        Array.from(
          document.querySelectorAll<HTMLLinkElement>("link[hreflang]"),
          (link) => [link.hreflang, link.href],
        ),
      ),
      ids: Array.from(
        document.querySelectorAll("[id]"),
        (element) => element.id,
      ),
      paragraphs: Array.from(document.querySelectorAll("main p"), (element) =>
        element.textContent.trim(),
      ).filter((text) => text.length > 80),
      sections: Array.from(
        document.querySelectorAll("main section[id]"),
        (element) => element.id,
      ),
      links: Array.from(document.querySelectorAll("[href],[src],[poster]"))
        .flatMap((element) =>
          ["href", "src", "poster"].map((attr) => element.getAttribute(attr)),
        )
        .filter((link): link is string => link !== null),
    };
  });
}
function checkMetadata(
  route: string,
  metadata: Awaited<ReturnType<typeof readMetadata>>,
) {
  const docs = route.endsWith("/docs/");
  const url = origin + route;
  expect(metadata.canonical).toBe(url);
  expect(metadata.ogUrl).toBe(url);
  expect(metadata.title.trim()).toBeTruthy();
  expect(metadata.description?.trim()).toBeTruthy();
  expect(metadata.ogTitle).toBe(metadata.title);
  expect(metadata.twitterTitle).toBe(metadata.title);
  expect(metadata.ogDescription).toBe(metadata.description);
  expect(metadata.twitterDescription).toBe(metadata.description);
  expect(metadata.image).toBe(origin + "/tailor/og-image.png");
  expect(metadata.twitterImage).toBe(metadata.image);
  expect(metadata.card).toBe("summary_large_image");
  expect(metadata.alternates["x-default"]).toBe(origin + "/tailor/");
  for (const lang of languages)
    expect(metadata.alternates[lang]).toBe(
      `${origin}/tailor/${lang.toLowerCase()}/${docs ? "docs/" : ""}`,
    );
}

test.use({ javaScriptEnabled: false });

test("published HTML has working links, localized metadata and matching CLI documentation", async ({
  page,
}) => {
  const commands = readGit("ls-tree", "--name-only", "origin/main:commands")
    .split("\n")
    .sort();
  const release = /^## (\d+\.\d+\.\d+) /m.exec(
    readGit("show", "origin/main:CHANGELOG.md"),
  )?.[1];
  expect(release).toBeDefined();
  const targets = new Map<string, string[]>();
  const references = new Set<string>();
  const descriptions = new Set<string>();
  const structures = new Map<string, string[]>();
  const translations = new Map<string, string[]>();
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    const metadata = await readMetadata(page);
    const docs = route.endsWith("/docs/");
    checkMetadata(route, metadata);
    if (route !== "/tailor/") {
      const kind = docs ? "docs" : "home";
      expect(metadata.paragraphs.length).toBeGreaterThan(0);
      const previous = translations.get(kind) ?? [];
      expect(
        metadata.paragraphs.filter((text) => previous.includes(text)),
        route,
      ).toEqual([]);
      translations.set(kind, [...previous, ...metadata.paragraphs]);
      expect(metadata.sections).toEqual(
        structures.get(kind) ?? metadata.sections,
      );
      structures.set(kind, metadata.sections);
      descriptions.add(metadata.description ?? "");
    }
    if (docs) {
      await expect(page.locator(".docs-version-pill")).toContainText(
        "v" + String(release),
      );
      expect(
        (await page.locator("#ai-commands dt").allTextContents())
          .map((text) => text.trim())
          .sort(),
      ).toEqual(commands);
    }
    targets.set(route, metadata.ids);
    for (const link of metadata.links) {
      if (link.startsWith("mailto:") || link.startsWith("data:image/"))
        continue;
      const target = new URL(link, origin + route);
      expect(target.protocol).toBe("https:");
      if (target.origin === origin) references.add(target.href);
    }
  }
  expect(descriptions.size).toBe(6);
  for (const href of references) {
    const { pathname, hash } = new URL(href);
    expect(pathname).toMatch(/^\/tailor\//);
    if (targets.has(pathname)) {
      if (hash)
        expect(targets.get(pathname), href).toContain(
          decodeURIComponent(hash.slice(1)),
        );
    } else
      expect(
        existsSync("dist/" + pathname.slice("/tailor/".length)),
        href,
      ).toBe(true);
  }
});
