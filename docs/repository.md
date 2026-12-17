# Website repository protection

The solo maintainer uses a branch from `gh-pages` and opens a pull request targeting `gh-pages`. The repository default, `main`, holds the CLI. This guide describes the intended website policy. GitHub reported [ruleset 29772964](https://github.com/crisbraatz/tailor/rules/29772964) active on 2026-12-17. The effective branch rules require the GitHub Actions check `verify` and a PR with zero required approvals.

## Local checks for a website branch

Follow the [local setup](../README.md#run-the-site-locally) and [verification steps](../README.md#verify-a-change). The publication test expects `origin/main` to point to the Tailor CLI. If your fork uses a different default branch, refresh that reference from the upstream CLI before testing.

For local secret and dependency checks, install [Gitleaks](https://github.com/gitleaks/gitleaks#installing) and [OSV-Scanner](https://google.github.io/osv-scanner/installation/). Run `.githooks/pre-commit` from the repository root after staging changes. It scans staged content for secrets and checks the staged lockfile when it changes. A hook enabled only on `gh-pages` will not run on your topic branch.

The [asset tests](../tests/unit/budgets.test.ts) limit total raw JavaScript to 160 KiB, CSS to 64 KiB, HTML to 1,152 KiB, MP4 files to 70 MiB and video posters to 10 MiB. Review size changes before raising a limit. The publication test flags duplicate long paragraphs across languages. A human reviewer still needs to check translation quality.

## Reproduce the website ruleset

1. In the GitHub repository settings, open Rules → Rulesets and create an active branch ruleset targeting only `gh-pages`. Leave the bypass list empty.
2. Restrict deletions, block force pushes and require a pull request before merging. Set required approvals to zero so the maintainer can merge their own PR.
3. After [website-ci](../.github/workflows/website-ci.yml) runs on a PR, require the `verify` status check from GitHub Actions. Select the actual check from the recent runs.
4. Allow only administrators to create `website-v*` tags. Block changes, deletion and force pushes in a second ruleset with no bypass. Publish a `website-v*` tag only from a validated commit on `gh-pages` as described in the [deployment guide](deploy.md).

## Verify

- Confirm the active rules target `gh-pages` and leave the CLI branch unchanged.
- On a test PR, check that merging is blocked while validation is pending or failing and allowed once it passes without a second reviewer.
- Check the effective rules for direct pushes, force pushes and deletion in GitHub settings.

## Preparing a stable release

Before tagging, fetch remote tags and identify the highest stable version for this
product by numeric version order. Compare it with the last successful Pages deployment.
Stop on discrepancies. Review the diff since that tag and explain the proposed
major (incompatible), minor (compatible feature), patch (compatible fix) or no
release decision. Ask the maintainer to confirm the version, including the first
release. Recheck the baseline before creating the tag. Use one nonempty changelog
section for the approved version. Never move an existing tag.
