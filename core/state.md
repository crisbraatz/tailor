# Project state: `.tailor/`

Tailor owns the contents of `.tailor/`. Regenerate managed artifacts when necessary,
preserve confirmed decisions and session progress, and keep project content outside this
directory. This ownership never extends to user configuration or other project files.

## Layout

```
.tailor/
  state.json          # machine-readable state (schema below)
  project.md          # FULL MEMORY: what the project is and has delivered
  decisions/          # ADRs, one decision per file: 0001-<slug>.md
  features/<slug>.md  # solution, flow and acceptance criteria of each feature
  exemplar.md         # pointer to the project's reference code (see readability.md)
  design.md           # projects with screens: references, tokens and principles (see design.md)
  design/references/  # reference images the user attached
  skills/
    tech/             # level 2: technology skills
    style/            # level 2: style skills (formatter, analyzers, idioms, references)
    business/         # level 3: business skills
    local/            # level 2 skills without an open license, exported per machine (git-ignored)
  session/            # PARTIAL MEMORY: local only, git-ignored, deleted when a command succeeds
    lock.json
    checkpoint.json
    interview.md
    plan.md
```

The project's `.gitignore` must contain `.tailor/session/` and `.tailor/skills/local/`.

## `state.json`

```json
{
  "schemaVersion": 1,
  "tailorVersion": "v1.1.0",
  "initialized": true,
  "initializedBy": "tailor-new-project",
  "readmeAudience": "end-user",
  "saveMode": "main",
  "platforms": ["web", "api"],
  "environments": ["local", "production"],
  "repository": {
    "remote": "origin",
    "host": "github",
    "provider": "github",
    "defaultBranch": "main",
    "baseBranch": null,
    "visibility": "private",
    "collaboration": "solo",
    "protection": {
      "branchProtected": false,
      "requirePullRequest": false,
      "requireReviews": false,
      "requiredChecks": [],
      "blockForcePushAndDeletion": true,
      "releasePermissions": false
    }
  },
  "brand": {
    "slug": "my-app",
    "source": "tailor",
    "themeModes": "light-dark",
    "logo": { "single": null, "light": "brand/my-app-logo-light.svg", "dark": "brand/my-app-logo-dark.svg" },
    "icon": { "single": "brand/my-app-icon.svg", "light": null, "dark": null },
    "openGraph": "brand/my-app.png"
  },
  "exemplar": null,
  "pending": {
    "warningsBaseline": null,
    "readabilityDebt": 0
  },
  "lastCommand": { "name": "tailor-add-feature", "finishedAt": "2026-11-27T10:00:00Z" }
}
```

- `initialized` becomes `true` only when `tailor-new-project` or `tailor-adopt-project` finishes
  successfully. Every other command except `tailor`, `tailor-resume-session`, and `tailor-preferences`
  refuses to run without it.
- `profile`: machine-level `$TAILOR_HOME/preferences.json` → `profile` (`layperson` or `professional`;
  [interventions.md](interventions.md)) is the only source.
- `saveMode`: `main` (direct commits on the integration target) or `branch` (one branch per command
  from that target; see [git.md](git.md)).
- `readmeAudience`: primary reader of `README.md` — `end-user`, `developer`, `operator`, `contributor`,
  or `unknown` (not yet determined in an older project; see [project-readme.md](project-readme.md)).
- `repository.remote`: primary remote name (usually `"origin"`), or `null` when local-only.
- `repository.host`: `github`, `gitlab`, `other`, or `none` (local-only).
- `repository.provider`: specific code host name when known (`github`, `gitlab`, `bitbucket`, `gitea`,
  `self-hosted`, etc.), `none` when local-only, or `unknown` when an unrecognized remote has not been
  confirmed yet.
- `repository.defaultBranch`: detected default branch name (for example `main`, `master`, `trunk`); falls
  back to `main` only for a brand-new unnamed repository. Detect missing values from Git.
- `repository.baseBranch`: optional product integration branch. Null or absent uses
  `defaultBranch`. Preserve a confirmed independent target across migrations.
- `repository.visibility`: `public`, `private`, `local` (when `host` is `none`), or `unknown` (not yet
  decided in an older project).
- `repository.collaboration`: `solo`, `team`, or `unknown` (not yet decided in an older project).
- `repository.protection`: confirmed protection expectations (`branchProtected`, `requirePullRequest`,
  `requireReviews`, `requiredChecks` list of expected CI check names, `blockForcePushAndDeletion`,
  `releasePermissions`), or `null` when not yet decided in an older project.
- `brand`: recorded visual identity paths (`slug`, `source`: `existing` | `tailor` | `unknown`,
  `themeModes`: `light-dark` | `single`, `logo` and `icon` objects each holding either `single` or
  `light`/`dark` paths independently, and `openGraph` path or `null`), or `null` when no brand exists
  yet ([design.md](design.md#asset-naming-and-storage-contract)).
- `pending.warningsBaseline`: number of inherited warnings (adopted projects), `null` when zero.
- `pending.readabilityDebt`: number of open items in the readability debt list of `project.md`.

Older `.tailor/` folders missing newer optional fields remain valid under `schemaVersion: 1`; see
[migrations.md](migrations.md#additive-state-evolution-same-schemaversion) for backfilling defaults and
asking only when pertinent.

## `project.md` (full memory)

Sections, in this order. Keep it current at the end of every successful command.

1. **Business**: goal, audience, problem, volume, product purpose, product languages.
2. **Platforms and environments**.
3. **Stack**: every technology with its version and why it was chosen.
4. **Architecture**: style, modules or services, main patterns.
5. **Delivery and repository**: who uses the product and how they get it, where it runs, where the code
   lives (provider, default branch, visibility intent, collaboration, save mode, protection policy), CI
   file, CI verification status (local parity verified; remote status verified, unverified, or not
   applicable) and any pinned-version compatibility exceptions, deploy pipeline file, link to the deploy
   guide, and link to the repository protection guide (when a remote exists).
6. **Features**: one concise line per delivered feature ordered **most recently created or changed
   first**, linking to `features/<slug>.md` with the last-changed date `(YYYY-MM-DD)` and a short summary.
   Keep full flows, acceptance criteria, and verification ledgers inside `features/<slug>.md`, loaded on
   demand.
7. **Pending**: inherited warnings baseline and the readability debt list (file, rule, short fix).
8. **History**: one line per finished command (date, command, summary), keeping at most the **20 most
   recent entries** (older history lives in `git log`; trimming old rows never drops current stack,
   architecture, features, or pending items).

## Context size budgets

Keep long-lived projects token-efficient and fast to resume across AI tools:

| Artifact | Target | Hard ceiling | What stays inside |
|---|---|---|---|
| `.tailor/project.md` | `<= 12 KB` | `16 KB` | Current Business, Platforms, Stack, Architecture, Delivery/Repository, 1-line Feature index, open Pending items, and last 20 History rows. Detailed feature specs stay in `features/<slug>.md`. |
| `.tailor/session/checkpoint.json` | `<= 4 KB` | `8 KB` | Compact structured state (`command`, `step`, short `detail`, `next`, `slug`, `attempts`, `activeTask`, approval flags, `updatedAt`). Never embed raw conversation transcripts, diffs, or full logs. |
| Worker task briefing | `<= 4 KB` | — | Single task's acceptance criteria, target files, exemplar path, and required skill paths only — never the full interview transcript or unrelated feature specs ([tiers.md](tiers.md)). |

## Features

`features/<slug>.md`: problem, solution, flow (numbered steps), acceptance criteria (Given/When/Then),
affected modules, data changes, and the date of each change.

## ADRs

Create an ADR **only** when the interview asked the user to approve a change of technology, architecture
or design pattern — including the initial choices of `tailor-new-project` and a removal that drops a
technology. A feature that follows the existing stack and patterns never creates an ADR.

Template (Michael Nygard format):

```markdown
# 3. Use PostgreSQL as the primary database

Status: Accepted · 2026-11-27

## Context
## Decision
## Alternatives
## Consequences
```

A new decision never edits an old ADR: it creates a new one and sets the old one to
`Status: Superseded by ADR 7`.

## Bridges for each AI tool

At the end of `tailor-new-project` and `tailor-adopt-project`, write from `~/.tailor/app/templates/bridges/`:
`AGENTS.md`, `CLAUDE.md` and `.github/copilot-instructions.md`. They all point to `.tailor/`
and to the project skills, so any AI tool that opens the repository knows the rules.
