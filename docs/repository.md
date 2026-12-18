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

## Promote a release candidate

1. Merge the versioned changelog and wait for main CI. Push an annotated `vX.Y.Z-rc`
   at that exact commit. For retries use `-rc.2`, `-rc.3` and so on. Never reuse tags.
2. The release workflow checks the candidate, runs the suite, renders notes for the
   final number and checks installer hashes. Candidates are never distributed.
3. With the candidate checked out locally and the maintainer authenticated, run
   `node .github/promote.mjs vX.Y.Z-rc`. It requires a successful candidate push run,
   unchanged main, matching remote candidate and an unused final version. Only the
   maintainer pushes the annotated stable tag. No new bypass or service token is needed.
4. The stable tag authorizes installation. The workflow verifies the candidate again
   before publishing an immutable release. If publication fails, rerun the stable
   workflow at the same tag. Check the public release and SHA256SUMS. Never retag.

## Verify a bootstrap installer

Choose a specific immutable release on the repository's Releases page. Download its
SHA256SUMS asset and the installer from the exact tagged source. Before running it,
compare the corresponding digest with `shasum -a 256 install.sh` on macOS,
`sha256sum install.sh` on Linux or `Get-FileHash install.ps1 -Algorithm SHA256` on Windows.
Stop on any difference. The one-line commands trust the current main branch directly.
