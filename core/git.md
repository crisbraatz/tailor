# Git

Tailor never integrates with hosting APIs (GitHub, GitLab or others). It only uses git. Account,
plan, permission and branch-protection changes always stay with the repository owner.

## Preflight and isolated saves

1. At the Git root run `node ~/.tailor/app/core/git-context.mjs inspect` using the
   selected Tailor snapshot. For a new folder, inspect existing files first and initialize Git only during approved setup. Record
   the branch, HEAD, staged, unstaged and untracked paths in the local session. Review
   `git status --porcelain=v1`, `git diff` and `git diff --cached` privately. Never log
   credentials or file contents in checkpoints. Stop on conflicts, detached HEAD,
   interrupted Git operations or ambiguous ownership. Preserve existing work. Never
   stash, reset, clean or discard someone else's changes to proceed.
2. Resolve the target below. Verify the local base against its upstream when available.
   On divergence, missing refs or a branch in another worktree, stop and explain.
   Do not switch away from unrelated edits. Reuse a session branch only after verifying
   its recorded base, HEAD and scope. Defer branch creation until a real change is
   planned. Prefer an isolated checkout when necessary. Keep existing staged work out
   of the command's index. If isolation is unavailable, stop before editing.
3. On resume and before saving, compare with the checkpoint. Reconcile unexpected
   ref changes and edits, including overlapping hunks in a planned file, before continuing.
   Stage only reviewed paths with `git --literal-pathspecs add -- <paths>`. Never stage
   the whole tree. Include both sides of renames. Run
   `node ~/.tailor/app/core/git-context.mjs check-save <approved-paths>` with the
   exact root-relative file list. This checks paths only. Review the complete staged
   diff and `git diff --cached --check` before committing. Verify the resulting commit
   against the reviewed diff and confirm unrelated changes remain intact before push.
4. An unchanged result means no history entry, timestamp churn, commit or push.
   Do not rewrite equivalent content, duplicate ignore entries or refresh provenance
   solely to advance a date. If this session created an unused branch, return to its
   original branch and delete only that empty branch after confirming unchanged refs
   and a clean worktree. Preserve previous saves on resume.

## Before the first save

- **Identity**: if `git config user.name` or `user.email` is empty, explain and ask the user for the values
  to set (local to the repository unless they prefer global).
- **Remote and code host**: run `git remote -v` (one command per call).
  - No remote → warn in plain words that nothing will be pushed and the code stays only on this
    computer; record `repository.remote = null`, `repository.host = "none"`, `repository.provider = "none"`,
    and `repository.visibility = "local"`.
  - One clear remote → record `repository.remote` (usually `origin`), classify `repository.host`:
    - `github.com` or GitHub Enterprise → `host = "github"`, `provider = "github"`
    - `gitlab.com` or self-hosted GitLab → `host = "gitlab"`, `provider = "gitlab"`
    - Another provider (for example Bitbucket, Gitea, Forgejo, Codeberg, Azure DevOps, or a custom
      self-hosted server) → `host = "other"`, `provider = "<provider-name>"` when identifiable or
      `"unknown"` until confirmed.
  - Multiple or ambiguous remotes → prefer `origin` when it is clearly the primary source repository;
    otherwise ask one plain-language question to pick the primary source remote.
- **Default branch**: detect it without assuming `main` (run one git command per call):
  1. When a remote exists, inspect `git symbolic-ref --short refs/remotes/<remote>/HEAD` and strip the
     `<remote>/` prefix.
  2. Otherwise inspect `git branch --show-current` (or `git symbolic-ref --short HEAD` on an unborn
     branch).
  3. Record the detected name in `repository.defaultBranch` (for example `main`, `master`, `trunk`, or
     `develop`). Fall back to `main` only when creating a brand-new unnamed repository. Never rename an
     existing default branch.
- **Integration target**: use `repository.baseBranch` when a product deliberately
  integrates elsewhere, otherwise `repository.defaultBranch`. Verify the target exists
  using Git (except an unborn initial branch). Use `git ls-remote --symref <remote> HEAD`
  if the tracking HEAD is missing or suspect. Confirm an ambiguous product target.
  Never infer a persistent override from a topic branch. Apply protection advice, CI,
  saves and PR/MR targets to this base. Keep the actual default for host discovery.
- **Code hosting vs. product hosting**: keep them separate. CI configuration and repository protection
  guidance always follow the **code host** (`repository.host`), while the deploy pipeline and deploy
  guide follow the **product delivery target**. For example, a site published on GitHub Pages whose
  source code is hosted on GitLab or another provider gets CI and protection guidance for the source
  provider, plus deploy guidance for GitHub Pages.

## Repository decisions and protection recommendations

Treat three decisions as distinct — never assume one answers another:

1. **Product availability**: who can use the product and how they get it.
2. **Repository visibility**: who can see the source code (`public`, `private`, `local`, or `unknown`).
3. **Open-source license**: whether others have legal permission to use, modify, or redistribute the
   code ([open-source.md](open-source.md)).

Recommend protections in plain language (adapted to `profile`) based on visibility, solo vs. team
collaboration, open-source intent, and delivery/release needs:

| Situation | Recommended protections | Recommended `saveMode` |
|---|---|---|
| Local-only (`host = "none"`) | No remote settings apply; remind the owner the code has no remote backup. | `main` (default) |
| Private, solo | Block accidental force-push and deletion of the integration branch where supported. Pull-request workflow is optional unless the owner wants extra safety. | `main` (default; or `branch` if the owner protects the integration branch) |
| Private, team | Protect the integration branch, require PR/MR with review before merge, require passing CI checks, block force-push and branch deletion, and restrict release/tag permissions when warranted. | `branch` (recommended; confirm with the owner) |
| Public or open-source (solo or team) | Protect the integration branch, require PR/MR workflow (plus review when collaborators exist; note solo maintainers can use self-merged PRs with passing checks), require passing CI checks, block force-push and branch deletion, and restrict release/tag permissions when warranted. | `branch` (recommended; confirm with the owner) |

Map recommendations to the actual provider's current settings and plan without inventing unavailable
menus or asking for credentials:

- **GitHub**: Repository Rulesets (preferred) or Branch Protection Rules targeting the integration branch,
  plus tag rulesets or protected environments for releases when warranted. Note clearly that GitHub
  applies branch protection and rulesets on public repositories on Free plans, while enforcement on
  private repositories depends on the account or organization plan (Pro, Team, Enterprise).
- **GitLab**: Protected Branches on the integration branch (restrict direct push, allow merge through MRs,
  require passing pipelines, require approvals where the plan supports them) and Protected Tags for
  releases when warranted.
- **Other / self-hosted / unknown host**: explain the same protection principles in provider-neutral
  terms; once the owner names the provider, map them to that provider's current branch-protection,
  merge-check, and tag-permission settings.
- **First-run required checks**: explain clearly (in plain words for a layperson) when CI checks must
  run at least once on a push or PR/MR before the provider lists them to be selected as required status
  checks.

Always provide `docs/repository.md` from
`~/.tailor/app/templates/project/repository-guide.md`, tailored to the user's `profile`, provider,
the integration branch, and confirmed protection policy, including a short verification checklist. Never
narrate file names during the interview; after saving, tell the user where to find the guide.

## Save modes (`state.json` → `saveMode`)

Both modes use the integration target resolved above.

| Mode | For each command with changes |
|---|---|
| `main` (default) | commit directly on the integration branch, then push (when a remote exists) |
| `branch` | create `tailor/<type>/<slug>` from the integration branch, commit, push the branch; the user opens the PR/MR targeting the integration branch |

`<type>`: `project`, `feature`, `change`, `removal`, `skills`, `stack`, `migration`.

- **Policy-guided decision**: saving directly to the integration branch (`main` mode) remains Tailor's default.
  During `tailor-new-project` and `tailor-adopt-project`, Tailor recommends `branch` mode (with the
  reason in plain language) when the project's visibility, collaboration, or confirmed protection
  policy calls for PRs/MRs, and decides this together with the user in the confirmation summary (the
  user may accept `branch` or keep direct saves to the integration branch). Users can switch `saveMode` anytime
  via `tailor-preferences`.
- **Greenfield initial scaffold**: `tailor-new-project` always saves the initial scaffold directly on
  the integration branch (pushing when a remote exists), even when `saveMode` is `branch`, because the
  repository starts clean with no business features yet (and this first push also seeds the base
  branch and first CI run). Subsequent commands follow the saved `branch` mode (`tailor/<type>/<slug>`).
  Only if the remote already rejects direct pushes to the integration branch due to pre-existing host
  protection, fall back to `tailor/project/<slug>` and explain so the owner can open the PR/MR.

## Commits

Tailor owns the default commit convention below and uses the global `git-workflow-and-versioning` skill
as supporting guidance. On adopted projects that already follow a documented commit convention, respect
that established convention instead of overriding it.

- **Subject**: Conventional Commits in en-US — `<type>[optional scope][!]: <imperative description>`
  (types: `feat`, `fix`, `refactor`, `chore`, `docs`, `build`, `ci`, `test`, `perf`). Example:
  `feat: add order tracking`, `fix(auth): refresh expired sessions`, `build: upgrade .NET to 12 LTS`.
- **Subject-only vs. concise body**:
  - **Trivial or mechanical changes** (typo fix, small docs tweak, routine single-line chore,
    formatting) may be subject-only.
  - **Substantive changes** (features, non-trivial fixes, architecture or policy changes, migrations,
    breaking changes, major upgrades) include a concise body explaining *why* the change was made,
    meaningful behavior differences, and any compatibility or migration impact.
- **Trailers** (separated by a blank line at the bottom of the message):
  - Include `BREAKING CHANGE: <impact and upgrade steps>` whenever user-facing behavior, APIs, or
    formats break (paired with `!` on the subject).
  - Authorship or attribution trailers (`Co-authored-by:`, `Signed-off-by:`) belong only in the trailer
    block when warranted or required by the repository — never as the sole body of a substantive commit.
- **Commit boundaries and hygiene**:
  - One commit per command with changes, plus a separate commit for a `.tailor/` format migration
    (`chore: migrate .tailor to schema vN`).
  - Never commit `.tailor/session/`, `.tailor/skills/local/`, or secrets.
  - Never force-push, never rewrite pushed history.
  - Push failure (no remote, no permission, offline): two attempts, then explain and leave the commit
    local.
  - Never skip git hooks (`--no-verify`) and never change code just to get a commit through.

## Tags, changelogs, and releases

Keep Git operations (`git commit`, `git tag`, `git push`) provider-neutral. Use host-specific
instructions (such as GitHub Releases or GitLab Releases) only for publishing or reviewing an
already-defined release.

- **Git-only version advice**: for an explicit stable release request, run
  `node ~/.tailor/app/core/git-context.mjs release <prefix> [remote]` at the
  candidate commit. Supply `v` or the confirmed product prefix (for example `website-v`)
  and the selected remote name when configured. The helper compares exact stable
  tags numerically and checks ancestry without fetching or changing refs. Resolve
  missing history, conflicting or local-only tags and offline remotes before deciding.
  A Git tag reserves a version. It does not prove publication. No matching tag means
  ask about the initial version. Handle prereleases and non-SemVer schemes separately.
- Review `git log` and `git diff` over the returned range, consumer-visible behavior,
  compatibility and migration requirements. Recommend major for incompatibility,
  minor for compatible additions, patch for compatible fixes or no release. Respect
  documented pre-1.0 conventions. Explain evidence and uncertainty. Show the baseline,
  proposed version and target commit. Confirm before tagging and rerun the check just
  before creating the tag. Stop if the baseline or candidate changed. Never move tags.
- **Explicit and independent**: creating release tags and publishing releases is always explicit and
  independent of routine feature, change, or removal saves.
- **Annotated tags**: for SemVer projects that release, tag the **exact verified release commit** with
  an annotated tag `vX.Y.Z` and a meaningful annotation message summarizing the release (for example
  `git tag -a v1.2.0 -m "Release v1.2.0: add order tracking"`). Never use lightweight tags for releases.
- **Multiple deliverables**: when a repository ships independent deliverables on separate cadences (for
  example an app/CLI on `main` and a website on `gh-pages`), use a consistent deliverable prefix such as
  `<deliverable>-vX.Y.Z` and record the scheme in `.tailor/project.md`.
- **Optional tag signing**: signing tags (`git tag -s`) is optional — apply it only when the project or
  owner requires signed tags.
- **Changelog and release notes**:
  - Maintain `CHANGELOG.md` in [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format
    (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`, plus `Upgrade notes` when users
    need to act). Keep version-specific upgrade and compatibility instructions in `CHANGELOG.md` and
    release notes rather than cluttering `README.md`.
  - Generate release notes from the **exact commit range** since the previous release tag
    (`<prev-tag>..<new-tag>`), including: user-facing changes, breaking changes and upgrade steps where
    relevant, verification details for shipped artifacts (such as `SHA256SUMS` or CI status), and an
    optional compare link.

## When the AI tool's sandbox blocks the save

Some AI tools run commands in a sandbox: `.git/` may be read-only, or a git hook may fail because the
tools it calls (build, tests, scanners) cannot run there. That is not a code failure, so do not count it
as an attempt and do not retry with code changes.

1. Read the error. Sandbox signs: "read-only file system", "operation not permitted" on `.git/`, a hook
   that cannot find or start a tool that works outside the sandbox.
2. Explain it to the user in plain words: the work is done and checked, only the save is blocked by the
   tool's protection.
3. Give the exact command (or commands, one per line) to run in their own terminal, from the project
   folder: the `git commit` with the prepared message and, if applicable, `git push`.
4. Ask the user to say when it ran. Then confirm with `git log -1` and `git status` before deleting
   `.tailor/session/` and finishing.
