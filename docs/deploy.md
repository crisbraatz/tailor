# Deploy the Tailor website

GitHub Pages serves the static Astro build under `/tailor/`. The [release workflow](../.github/workflows/website-pages.yml) publishes a validated website release when an explicit `website-v*` tag is pushed.

## 1. Account

Use a GitHub account with write access to the repository to push a website release tag. Repository settings require the corresponding repository permissions.

## 2. Credentials and secrets

The workflow uses GitHub Actions' built-in permissions to deploy to Pages. The validation job can read repository contents. The deploy job can write Pages deployments and request the identity token. No repository secrets are needed.

## 3. Connect the repository

In GitHub, open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**. If Pages already serves a site from a branch, coordinate the source change with its maintainers. If the deployment environment restricts refs, open **Settings → Environments → github-pages** and add a **Tag** rule matching `website-v*` under **Selected branches and tags**.

## 4. Publish a website release

1. Merge the website PR into `gh-pages` after the required `validate` check passes. Confirm the exact commit and its successful [Website CI run](https://github.com/crisbraatz/tailor/actions/workflows/website-ci.yml?query=branch%3Agh-pages).
2. Compare the changes since the previous website tag with the [website changelog](../CHANGELOG.md). Move the approved entries from Unreleased to a dated section in the release PR before tagging.
3. For an explicitly authorized release, create a new annotated `website-vX.Y.Z` tag on the verified commit. Use a unique version and a message describing the changes. Push only that tag. A CLI tag such as `vX.Y.Z` belongs to the separate CLI release process.
4. Follow **Actions → Website Pages**. The workflow checks the commit belongs to the website branch history, runs validation and uploads the build only if `dist/index.html` exists. Check the [entry page](https://crisbraatz.github.io/tailor/), each localized home page and its Docs after deployment.

## 5. Backups

Keep release tags and their commits in the repository. The tagged source pins Node and npm dependencies. Publication checks also depend on the current CLI branch and external sites.

## 6. Rollback

Verify the last known-good website commit against the current CLI and deployment requirements. If it still passes, publish it under a new annotated website tag after release approval. If it no longer passes, restore the affected files through a corrective PR, validate and release the resulting commit. Keep existing tags intact.
