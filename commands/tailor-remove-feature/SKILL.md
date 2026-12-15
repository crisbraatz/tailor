---
name: tailor-remove-feature
description: Removes an existing feature from a project managed by Tailor. Interviews the user to define the impact on code, data, dependencies and skills, asks for explicit approval, then executes, reviews and saves. Use when the user wants to take something out of the product.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-remove-feature

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

Same as `tailor-add-feature` step 0.

## 1. Guard

- `initialized: true` is required.
- Read ONLY `project.md` → `## Features` first (ordered most recently created or changed first) — never
  open every file under `features/`. Show all features if `<= 10`, or the **Top 10 most recent** (plus
  any keyword matches) with a clear note that the user can name an older feature. Because removal is
  destructive, always confirm the exact target feature explicitly before opening `features/<slug>.md` and
  running the impact analysis.
- Create the lock and checkpoint.

## 2. Impact analysis and interview

Delegate the analysis to an `execute`-tier worker and a `plan`-tier review, then present it to the user:

- **Code**: modules, endpoints, screens, tests that go away; other features that depend on it.
- **Screens**: what replaces what disappears (navigation, links, empty states) and whether the user wants
  to approve the screens before saving ([design](~/.tailor/app/core/design.md)).
- **Data**: tables, fields, files and messages that become unused. Ask what happens to existing data
  (delete, archive, keep). Deleting or changing data → backup and migration guide for where the project
  runs, delivered before executing.
- **Dependencies and technologies**: packages, services or infrastructure used only by this feature.
- **Architecture and patterns**: if the removal breaks or simplifies an architectural element or pattern,
  ask one question per decision, following the global and project skills.
- **Skills**: level 2 skills whose technology or architecture is no longer used anywhere; business skills
  that change or go away.

Ask the questions one at a time. Finish with a clear impact summary and ask for **explicit approval**
before executing anything.

## 3–5. Plan, execution, review

Follow [pipeline](~/.tailor/app/core/pipeline.md) with `deprecation-and-migration`; touched screens get the visual
review gate and, when asked for, the user's screen approval before saving. The full test suite must
pass; remove tests that only covered the removed feature.

## 6. Save

1. Remove `features/<slug>.md` content (keep the file with a "Removed on <date>" note and the reason),
   update `project.md` → Features, Stack and History, and refresh `README.md` per
   [project-readme.md](~/.tailor/app/core/project-readme.md) if the removed feature was documented for
   readers.
2. Remove level 2 skills that are no longer used; update business skills.
3. ADR when a technology or architectural element was removed (the old ADR becomes "Superseded by").
4. Commit and push: `feat!: remove <feature>` when behavior visible to users disappears, otherwise
   `refactor: remove <feature>`.
5. Delete `.tailor/session/` and tell the user what was removed.
