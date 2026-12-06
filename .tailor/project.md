# Tailor website

## Business

The official website introduces Tailor to people with or without a technical background and guides them through installation to their first use. A technical section explains the tool in more depth. The [Tailor README on main](https://github.com/crisbraatz/tailor/blob/main/README.md) is the canonical product source. The website is public and MIT-licensed. It supports English, Brazilian Portuguese, and Spanish. Traffic sizing was skipped for this static site.

## Platforms and environments

Web only. Develop locally and serve static files in production with GitHub Pages.

## Stack

- Astro 7.4.13 for static builds, layouts, components, and localized routing.
- Node.js 26.13.1 LTS and bundled npm 11.20.0 for the local and CI toolchain.
- TypeScript 6.0.3 in strict mode for Astro components and browser scripts.
- Native CSS for shared design tokens, themes, and component styles.

## Architecture

Astro prerenders pages by locale. The initial route is reserved for browser language detection. A localized URL identifies its own language. English is the fallback when the browser has no supported preference. The demo and language and theme controls use small client-side scripts. The site has no application service. See the [design reference](design.md) and [decisions](decisions/).

## Delivery

The website uses `gh-pages` in `crisbraatz/tailor` as its source and save branch. The tool uses `main`. [CI](../.github/workflows/website-ci.yml) validates changes and [the Pages workflow](../.github/workflows/website-pages.yml) publishes a build after a website release tag is pushed. See the [deployment guide](../docs/deploy.md).

## Features

- [Official website experience](features/official-website.md) includes the three localized home and Docs pages, the branded language entry, the Encore Festival demos and workflow diagrams, installation and first use, automatic updates, and open-source community files.
- [Project exemplar](exemplar.md) identifies the reference files for future changes.

## Pending

Readability debt is zero. There is no inherited warnings baseline.

## History

- 2026-11-29 · `tailor-new-project` · Scaffold the official Tailor website on `gh-pages`.
- 2026-11-30 · `tailor-add-feature` · Implement and approve the official website experience.
- 2026-12-06 · `tailor-change-feature` · Expand the demos, explain both workflows and add Docs references.
