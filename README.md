# Tailor website

This branch contains the source for the official Tailor website. The [project README](https://github.com/crisbraatz/tailor/blob/main/README.md) documents the Tailor tool.

## Local development

Use Node.js 26.13.1 and its bundled npm 11.20.0.

```sh
npm ci
npm run dev
```

Open `http://localhost:4321/tailor/`. The scaffold builds with no public pages. The first website feature will add the localized entry and onboarding.

Run `npm run check` to validate formatting, types, lint rules, the static build, and the test suites. Run `npm run build` to generate `dist/`.

Install [OSV-Scanner](https://google.github.io/osv-scanner/installation/) and [gitleaks](https://github.com/gitleaks/gitleaks/tree/v8.30.1#installing) to use the local hook. From the repository root, enable the hook on the website branch:

```sh
git config --local includeIf.onbranch:gh-pages.path ../.githooks/gitconfig
```

The hook scans staged changes for secrets and scans the staged dependency lockfile when it changes.

See the [deployment guide](docs/deploy.md) and [Tailor project memory](.tailor/project.md).
