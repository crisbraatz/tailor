# Project state: `.tailor/`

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
  "tailorVersion": "v1.0.0",
  "initialized": true,
  "initializedBy": "tailor-new-project",
  "profile": "layperson",
  "saveMode": "main",
  "platforms": ["web", "api"],
  "environments": ["local", "production"],
  "repository": { "remote": "origin", "host": "github" },
  "exemplar": null,
  "pending": {
    "warningsBaseline": null,
    "readabilityDebt": 0
  },
  "lastCommand": { "name": "tailor-add-feature", "finishedAt": "2026-11-27T10:00:00Z" }
}
```

- `initialized` becomes `true` only when `tailor-new-project` or `tailor-adopt-project` finishes
  successfully. Every other command except `tailor`, `tailor-resume-session` and `tailor-save-mode`
  refuses to run without it.
- `saveMode`: `main` or `branch` (see [git.md](git.md)).
- `repository.host`: `github`, `gitlab`, `other` or `none` (local only).
- `pending.warningsBaseline`: number of inherited warnings (adopted projects), `null` when zero.
- `pending.readabilityDebt`: number of open items in the readability debt list of `project.md`.

## `project.md` (full memory)

Sections, in this order. Keep it current at the end of every successful command.

1. **Business**: goal, audience, problem, volume, product purpose, product languages.
2. **Platforms and environments**.
3. **Stack**: every technology with its version and why it was chosen.
4. **Architecture**: style, modules or services, main patterns.
5. **Delivery**: where it runs, CI file, deploy pipeline file, link to the deploy guide.
6. **Features**: one line per delivered feature, linking to `features/<slug>.md`.
7. **Pending**: inherited warnings baseline and the readability debt list (file, rule, short fix).
8. **History**: one line per finished command (date, command, summary).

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
