---
name: tailor-update-skills
description: Refreshes the project's level 2 skills (technology and style) from their original sources — newer official skill versions, or regenerated skills when the official documentation has a newer version. Never adds new skills and never touches global skills. Use when the user wants the project's technology guidance to be up to date.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-update-skills

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

Same as `tailor-add-feature` step 0 (`initialized: true` required; lock and checkpoint).

## 1. Check each skill

For every folder in `.tailor/skills/tech/` and `.tailor/skills/style/`, and every entry in
`.tailor/skills/references.json`, read `SOURCE.md` and delegate to an `execute`-tier worker:

- **Technology skills** (`.tailor/skills/tech/`): check `$TAILOR_HOME/preferences.json` → `skillCatalog`
  first; only when `true`, check `$TAILOR_HOME/skill-catalog/`
  ([skill-catalog](~/.tailor/app/core/skill-catalog.md)) for a fresher verified entry on the same
  compatible version line; when `skillCatalog` is `false`, stale (`> 30 days`), or explicitly refreshing,
  check the pinned official source with minimal traffic:
  - **Official skill**: is there a newer version or commit at the same source?
  - **Generated skill**: is the official documentation now for a newer version of the technology the project
    uses? (Versions follow LTS → STS → never beta/RC.)
  - If unchanged, refresh the catalog entry's verification timestamp without regenerating. If offline, keep
    the verified local pin and disclose that freshness could not be checked online.
- **Style skills** (`.tailor/skills/style/`): check the official source directly (style skills stay
  project-local and are never stored in the catalog).
- **Local export** (no open license): is the exporting tool newer than the recorded version?

## 2. Present and apply

- Show the list of updates in plain words: skill, what changed, why it matters. Ask for approval once for
  the list (the user may exclude items).
- Vet each new version as in [skills](~/.tailor/app/core/skills.md), atomically update the matching
  `<version-line>` entry in `$TAILOR_HOME/skill-catalog/` only when `$TAILOR_HOME/preferences.json` →
  `skillCatalog` is `true` for open-license technology skills (keeping older supported version lines
  intact for other projects), replace the project folder, and update `SOURCE.md`
  (and for generated skills, update the `## References` section in `SKILL.md` with the source URLs,
  documentation version, and access date).
- Style skill changes that alter formatter or analyzer rules: run the formatter and analyzers; fix the code
  so the build stays at zero warnings, following the pipeline gates.

## 3. Rules

- Never add a skill here. New project skills only come from a feature that introduces a new technology or
  architecture.
- Skills for technologies no longer used are removed by `tailor-remove-feature`, not here.
- Never change global skills (`~/.tailor/app/skills/`).

## 4. Save

Commit and push: `chore: update project skills`. Delete `.tailor/session/` and summarize.

If no approved change remains, report the result without rewriting dates, state, history or Git refs.
