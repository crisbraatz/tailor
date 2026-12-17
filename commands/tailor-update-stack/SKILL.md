---
name: tailor-update-stack
description: Reads the project's current stack (including technologies added by features), lists available updates following the LTS policy, explains their impact, asks for permission, upgrades what was approved and runs the full regression suite. Use when the user wants to update languages, frameworks, libraries or tools of the project.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-update-stack

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

Same as `tailor-add-feature` step 0 (`initialized: true` required; lock and checkpoint).

## 1. Read the stack

An `execute`-tier worker reads the real stack from the code (project files, lockfiles, toolchain files, CI and
container images) — not only from `project.md`, since features may have changed it — and checks, for each
item, the latest version allowed by the policy: latest LTS → otherwise latest STS → never beta, RC or
preview. Also flag versions that are out of support.

## 2. Impact and approval

The `plan` tier explains each available update: current → target version, why it matters (support, security,
features), likely impact (breaking changes from the official migration guide, code to change, data
migrations), in the user's words. Ask for approval one item at a time; major upgrades of the main runtime
or framework get an ADR.

## 3. Upgrade

Follow [pipeline](~/.tailor/app/core/pipeline.md) with `deprecation-and-migration`:

1. Upgrade one approved item at a time, following the official migration guide.
2. Update the matching level 2 skills to the new version ([skills](~/.tailor/app/core/skills.md)): check
   `$TAILOR_HOME/preferences.json` → `skillCatalog` first; only when `true`, resolve the target version
   line from `$TAILOR_HOME/skill-catalog/` ([skill-catalog](~/.tailor/app/core/skill-catalog.md)) and
   atomically cache the new version line if missing (keeping older supported version lines intact in the
   catalog for other projects still pinned to them). When `skillCatalog` is `false`, skip reading and
   writing the local catalog.
3. Run **all** gates and the **full regression suite** after each item. Two failed attempts on an item →
   revert that item, explain, and ask whether to continue with the others.

## 4. Save

Update `project.md` → Stack and History. Commit and push: `build: update <items>`. Delete
`.tailor/session/` and summarize what was upgraded and what was skipped.

If no approved change remains, report the result without rewriting dates, state, history or Git refs.
