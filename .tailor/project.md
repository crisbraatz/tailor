# Tailor website

## Business

The official website introduces Tailor to people with or without a technical background and guides them through installation to their first use. A technical Docs section explains Tailor 2.0.0 in depth. The [Tailor README on main](https://github.com/crisbraatz/tailor/blob/main/README.md) is the canonical product source. The website is public and MIT-licensed. It supports English, Brazilian Portuguese, and Spanish. Traffic sizing was skipped for this static site.

## Platforms and environments

Web only. Develop locally and serve static files in production with GitHub Pages.

## Stack

- Astro 7.5.2 for static builds, layouts, components, and localized routing.
- Node.js 26.15.0 LTS and bundled npm 11.21.3 for the local and CI toolchain.
- TypeScript 6.0.3 in strict mode for Astro components and browser scripts.
- Native CSS for shared design tokens, themes, and component styles.
- Astro Check 0.9.12 and Node types 26.6.12 for diagnostics. Keep TypeScript 6.0.3 until Astro Check and typescript-eslint support TypeScript 7.
- Knip 6.56.2 for unused dependencies, files and exports. Prettier 3.10.3 with prettier-plugin-astro 1.1.2 for formatting. ESLint 10.17.0 with eslint-plugin-astro 3.2.3 and typescript-eslint 8.76.0 for component and script checks.
- Stylelint 18.2.0 with stylelint-config-standard 41.1.0 and postcss-html 2.0.1 for CSS checks.
- Node's test runner, Playwright 1.66.0 (Chromium, Firefox and WebKit) and @axe-core/playwright 4.14.1 for unit, browser and accessibility tests.
- GitHub Actions uses checkout 7.0.1, setup-node 7.2.0, upload-pages-artifact 5.0.0 and deploy-pages 5.0.1. OSV-Scanner 2.8.0 checks the lockfile and Gitleaks 8.30.1 scans history.

## Architecture

Astro prerenders pages by locale. The initial route is a dark-default branded splash reserved for browser language detection (with `<noscript>` fallback links and unified OpenGraph/Twitter/SEO metadata via `SiteMeta.astro`). A localized URL identifies its own language. English is the fallback when the browser has no supported preference. The 10-command Encore demo, responsive localized promo video showcase (`#video`), vertical stitched workflow, exclusive 3D flip cards, exclusive FAQ, Docs sidebar scroll-spy, and language/theme controls use small client-side scripts. The site has no application service. See the [design reference](design.md) and [decisions](decisions/).

The [project exemplar](exemplar.md) identifies reference files for future changes.

## Delivery and repository

The public GitHub repository `crisbraatz/tailor` defaults to `main` for the CLI. The website uses `gh-pages` as its project default and PR target. Its sole maintainer opens branches from `gh-pages` and can merge a self-authored PR after `verify` passes. The intended policy blocks force pushes and deletion and limits website tag creation to administrators. GitHub ruleset 29772964 was verified active on 2026-12-17. The branch README guides contributors through setup, verification and a worked example. See the [website changelog](../CHANGELOG.md) and [accessibility guide](../ACCESSIBILITY.md). [CI](../.github/workflows/website-ci.yml) validates changes. Local checks passed on 2026-12-17. Check the associated PR and release runs for remote validation. The [Pages workflow](../.github/workflows/website-pages.yml) publishes a build after a website release tag (`website-v*`) is pushed. See the [repository protection guide](../docs/repository.md) and [deployment guide](../docs/deploy.md).

## Features

- [Official website experience](features/official-website.md) (2026-12-17) covers language detection, localized Home and Docs, the interactive command demo, videos, installation and accessibility.

## Pending

Readability debt is zero. There is no inherited warnings baseline.

## History

- 2026-11-29 · `tailor-new-project` · Scaffold the official Tailor website on `gh-pages`.
- 2026-11-30 · `tailor-add-feature` · Implement and approve the official website experience.
- 2026-12-06 · `tailor-change-feature` · Expand the demos, explain both workflows and add Docs references.
- 2026-12-15 · `tailor-change-feature` · Redesign Home, Docs, and entry splash for Tailor 2.0.0 with 10-command interactive flows, circular stitched visual language, and unified OpenGraph metadata.
- 2026-12-15 · `tailor-change-feature` · Add localized responsive (`16:9` desktop / `4:5` mobile) promo video showcase with WebVTT captions and optimized cover/video assets after the Hero.
- 2026-12-17 · `tailor-update-stack` · Update Node, Astro, validation tools and CI pins. Record the website PR policy and brand assets.
- 2026-12-17 · `tailor-update-skills` · Verify seven skills and refresh Astro and native CSS style references without changing rules.
- 2026-12-17 · `tailor-change-feature` · Protect gh-pages, verify generated output against main, enforce asset budgets, remove unused exports and redundant files, and extend browser coverage.
- 2026-12-17 · Documentation · Align the contributor README, accessibility guidance, website release history and branch instructions with the protected workflow.
