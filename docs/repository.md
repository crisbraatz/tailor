# Tailor repository policy

This repository has two independent integration branches. Start each change from its target branch and open a pull request back to that branch. Both rulesets require the GitHub Actions check `verify`, allow the sole maintainer to merge without a second reviewer, and block deletion and force pushes. Neither branch has a bypass.

| Target | What must pass | Publication |
|---|---|---|
| `main` | [ci](../.github/workflows/ci.yml) combines static validation, POSIX tests on Linux and macOS, and Windows tests. | [GitHub Releases](../.github/workflows/release.yml) from `v*` tags |
| `gh-pages` | [website-ci](https://github.com/crisbraatz/tailor/blob/gh-pages/.github/workflows/website-ci.yml) checks the site independently. | [GitHub Pages](https://github.com/crisbraatz/tailor/blob/gh-pages/docs/deploy.md) from `website-v*` tags |

## Verify changes

Follow [Contributing](../CONTRIBUTING.md) for local CLI checks. Review the individual jobs when the aggregate fails. A failed, cancelled or skipped prerequisite must prevent a successful CLI result. If the check name changes, run the replacement on a PR and confirm its source before changing the [rulesets](https://github.com/crisbraatz/tailor/settings/rules). Keep the previous requirement until the replacement has passed.

Dependabot checks GitHub Actions on both branches and npm in the CLI test tools and website weekly. Minor and patch upgrades are grouped by ecosystem and branch. Major upgrades remain separate.

## Release access

Only repository administrators can bypass the creation restriction for `v*` and `website-v*`. Separate rulesets block updates, force pushes and deletion with no bypass. Confirm the commit belongs to the correct branch and has passed CI before creating a tag.

The CLI publishes through the `release` environment, restricted to `v*` tags. New GitHub Releases are immutable. The website uses the `github-pages` environment and [its own policy](https://github.com/crisbraatz/tailor/blob/gh-pages/docs/repository.md). A merge alone publishes neither product. Correct a published version with a new tag.

The CLI release workflow compares against the latest published stable CLI release.
If a stable tag after it has no publication, inspect the failed run and confirm that
the next version supersedes it. Add one `<!-- supersedes-unpublished: vX.Y.Z -->`
per confirmed gap to the new version section of `CHANGELOG.md` alongside real notes.
These markers are omitted from release notes. Never move or delete a tag.

After a stable release is public, CI creates a lightweight `published-vX.Y.Z` tag at
the same commit as the protected annotated version tag. Clients from 2.1.0 onward
select only publication markers and check the downloaded commit. If the marker step
fails, verify the public release, checksums and tagged commit before creating the
missing marker. Never move an existing marker. Earlier clients still use version tags.
