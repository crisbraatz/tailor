<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/tailor-logo-dark.svg">
  <img src="brand/tailor-logo-light.svg" alt="Tailor" width="300">
</picture>

# Tailor website

[![License MIT](https://img.shields.io/badge/license-MIT-d83c26.svg)](LICENSE)
[![Website CI on gh-pages](https://github.com/crisbraatz/tailor/actions/workflows/website-ci.yml/badge.svg?branch=gh-pages)](https://github.com/crisbraatz/tailor/actions/workflows/website-ci.yml?query=branch%3Agh-pages)

[Visit the website](https://crisbraatz.github.io/tailor/) · [Read the Docs](https://crisbraatz.github.io/tailor/en/docs/) · [Install Tailor](https://github.com/crisbraatz/tailor/blob/main/README.md)

</div>

This branch powers Tailor’s public website in English, Brazilian Portuguese and Spanish. Visitors can try a simulated project interview, follow a command through verification and find installation instructions for their platform.

The site is itself a Tailor project. You can trace a feature from the original requirement to the code and tests that verify it.

## Run the site locally

Start on `gh-pages`. The repository’s default branch, `main`, contains the CLI. Use the Node.js version in [`.node-version`](.node-version) and its bundled npm. You can run the site without installing Tailor.

```sh
npm ci
npm run dev
```

Open [localhost:4321/tailor/](http://localhost:4321/tailor/). The entry page uses your saved language or browser preferences. To bypass language detection, open [English](http://localhost:4321/tailor/en/), [Português](http://localhost:4321/tailor/pt-br/) or [Español](http://localhost:4321/tailor/es/).

## Follow one feature from request to test

Try resizing the home page while watching the video section. At `44rem`, the site switches between portrait and landscape media.

1. Read **AC-2** in the [website requirements](.tailor/features/official-website.md#acceptance-criteria). It defines what happens to the video, poster and captions.
2. Inspect [PromoVideo.astro](src/components/PromoVideo.astro) and the [localized media](public/video/).
3. Find the promo video test in [localized.spec.ts](tests/browser/localized.spec.ts). It checks both viewport sizes in each language.
4. Compare the result with the [verification record](.tailor/features/official-website.md#verification).

The [project overview](.tailor/project.md) connects the [architecture decisions](.tailor/decisions/), [design guidance](.tailor/design.md) and [project skills](.tailor/skills/).

## Verify a change

From the repository root, refresh the local reference to the CLI, install the three browsers and run the same project checks as CI.

```sh
git fetch origin main:refs/remotes/origin/main
npm exec --no -- playwright install chromium firefox webkit
npm run check
```

The checks cover formatting, types, linting, unused code, the static build, asset sizes and browser behavior. They also compare the Docs command list and version with `origin/main`. After a successful build, use `npm run preview` to inspect the output or `npm run check:links` to check external destinations with curl.

## Contribute

Create a branch from `gh-pages` and target **`gh-pages`** in your pull request. Update all three languages for copy changes. The [website CI workflow](.github/workflows/website-ci.yml) must pass before merge. Publishing requires a separate website release tag.

- [Website changes](CHANGELOG.md) · [Accessibility and reporting barriers](ACCESSIBILITY.md) · [Brand credits](docs/brand-assets.md)
- [Repository checks and protection](docs/repository.md) · [Deployment and rollback](docs/deploy.md)
- [Get help](https://github.com/crisbraatz/tailor/blob/main/SUPPORT.md) · [Code of conduct](https://github.com/crisbraatz/tailor/blob/main/CODE_OF_CONDUCT.md) · [Report a vulnerability privately](https://github.com/crisbraatz/tailor/blob/main/SECURITY.md)
