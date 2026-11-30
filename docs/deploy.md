# Deploy the Tailor website

GitHub Pages serves the static Astro build under `/tailor/`. The [release workflow](../.github/workflows/website-pages.yml) publishes a validated website release when an explicit `website-v*` tag is pushed.

## 1. Account

Use a GitHub account with write access to the repository to push a website release tag. Repository settings require the corresponding repository permissions.

## 2. Credentials and secrets

The workflow uses GitHub Actions' built-in permissions to deploy to Pages. The validation job can read repository contents. The deploy job can write Pages deployments and request the identity token. No repository secrets are needed.

## 3. Connect the repository

In GitHub, open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**. If Pages already serves a site from a branch, coordinate the source change with its maintainers. If the deployment environment restricts refs, open **Settings → Environments → github-pages** and add a **Tag** rule matching `website-v*` under **Selected branches and tags**.

## 4. First deploy

Once the first website feature is ready and CI has passed, use the commit on `gh-pages` you intend to publish. The workflow requires that commit to belong to the website branch history and its build to produce `dist/index.html`.

```sh
git switch gh-pages
git pull --ff-only origin gh-pages
npm ci
npm run check
git tag -a website-v1.0.0 -m "Release the Tailor website"
git push origin refs/tags/website-v1.0.0
```

Check **Actions → Website Pages** for the deployment and its URL. Open the URL and verify the entry page and the three localized routes.

## 5. Backups

Keep release tags and their commits in the repository. The published site can be rebuilt from its tagged source with the pinned Node version and npm lockfile.

## 6. Rollback

Create a new website release tag pointing to the last known-good website commit and push that tag. The pipeline validates and republishes that commit. Keep the existing release tags for traceability.
