# Git

Tailor never integrates with hosting APIs (GitHub, GitLab or others). It only uses git. Account,
plan, permission and branch-protection changes always stay with the repository owner.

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
| Private, solo | Block accidental force-push and deletion of `defaultBranch` where supported. Pull-request workflow is optional unless the owner wants extra safety. | `main` (default; or `branch` if the owner protects `defaultBranch`) |
| Private, team | Protect `defaultBranch`, require PR/MR with review before merge, require passing CI checks, block force-push and branch deletion, and restrict release/tag permissions when warranted. | `branch` (recommended; confirm with the owner) |
| Public or open-source (solo or team) | Protect `defaultBranch`, require PR/MR workflow (plus review when collaborators exist; note solo maintainers can use self-merged PRs with passing checks), require passing CI checks, block force-push and branch deletion, and restrict release/tag permissions when warranted. | `branch` (recommended; confirm with the owner) |

Map recommendations to the actual provider's current settings and plan without inventing unavailable
menus or asking for credentials:

- **GitHub**: Repository Rulesets (preferred) or Branch Protection Rules targeting `defaultBranch`,
  plus tag rulesets or protected environments for releases when warranted. Note clearly that GitHub
  applies branch protection and rulesets on public repositories on Free plans, while enforcement on
  private repositories depends on the account or organization plan (Pro, Team, Enterprise).
- **GitLab**: Protected Branches on `defaultBranch` (restrict direct push, allow merge through MRs,
  require passing pipelines, require approvals where the plan supports them) and Protected Tags for
  releases when warranted.
- **Other / self-hosted / unknown host**: explain the same protection principles in provider-neutral
  terms; once the owner names the provider, map them to that provider's current branch-protection,
  merge-check, and tag-permission settings.
- **First-run required checks**: explain clearly (in plain words for a layperson) when CI checks must
  run at least once on a push or PR/MR before the provider lists them to be selected as required status
  checks.

When `repository.host` is not `"none"`, write `docs/repository.md` from
`~/.tailor/app/templates/project/repository-guide.md`, tailored to the user's `profile`, provider,
`defaultBranch`, and confirmed protection policy, including a short verification checklist. Never
narrate file names during the interview; after saving, tell the user where to find the guide.

## Save modes (`state.json` → `saveMode`)

The target default branch is `repository.defaultBranch` (falling back to `main` if absent in older
project state).

| Mode | At the end of each command |
|---|---|
| `main` (default) | commit directly on `defaultBranch`, then push (when a remote exists) |
| `branch` | create `tailor/<type>/<slug>` from `defaultBranch`, commit, push the branch; the user opens the PR/MR targeting `defaultBranch` |

`<type>`: `project`, `feature`, `change`, `removal`, `skills`, `stack`, `migration`.

- **Policy-guided decision**: saving directly to `defaultBranch` (`main` mode) remains Tailor's default.
  During `tailor-new-project` and `tailor-adopt-project`, Tailor recommends `branch` mode (with the
  reason in plain language) when the project's visibility, collaboration, or confirmed protection
  policy calls for PRs/MRs, and decides this together with the user in the confirmation summary (the
  user may accept `branch` or keep direct saves to `defaultBranch`). Users can switch `saveMode` anytime
  via `tailor-preferences`.
- **Greenfield initial scaffold**: `tailor-new-project` always saves the initial scaffold directly on
  `defaultBranch` (pushing when a remote exists), even when `saveMode` is `branch`, because the
  repository starts clean with no business features yet (and this first push also seeds the base
  branch and first CI run). Subsequent commands follow the saved `branch` mode (`tailor/<type>/<slug>`).
  Only if the remote already rejects direct pushes to `defaultBranch` due to pre-existing host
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
  - One commit per command, plus a separate commit for a `.tailor/` format migration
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
