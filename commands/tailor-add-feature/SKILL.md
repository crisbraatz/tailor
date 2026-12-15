---
name: tailor-add-feature
description: Adds a new feature to a project managed by Tailor. Interviews the user one question at a time to define the solution, flow and acceptance criteria, then plans, implements, reviews and saves autonomously. Use when the user wants the product to do something it does not do yet.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-add-feature

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

1. Read `~/.tailor/app/core/README.md`, every file it lists, and the policies skill.
2. Identify the running tool ([tiers](~/.tailor/app/core/tiers.md)).
3. Check `schemaVersion` ([migrations](~/.tailor/app/core/migrations.md)).
4. If `.tailor/session/lock.json` exists, follow [resume](~/.tailor/app/core/resume.md) first.

## 1. Guard

- `.tailor/state.json` must have `initialized: true`. Otherwise explain and suggest `tailor-new-project`
  or `tailor-adopt-project`. Stop.
- Read `project.md` (using only its compact `## Features` index — never load every file under `features/`;
  open an individual `features/<slug>.md` only when directly related to this request), the project skills
  and the exemplar.
- If the request changes or fixes something listed in `project.md` → Features, confirm with one question
  and switch to `tailor-change-feature`.
- Create the lock and checkpoint.

## 2. Interview

**Exactly one question per message**, never several in one message, each with a recommendation when there are options; checkpoint after each answer. Cover, in order:

1. **Solution**: what the user wants to achieve, in their words; restate it to confirm.
2. **Flow**: the steps a user goes through, one question at a time until the flow is unambiguous.
3. **Screens**, when the feature shows anything to users: which screens, whether they follow
   `.tailor/design.md` or need references (link or attachment), whether any adopted non-standard brand
   assets outside `brand/` fall within this feature's scope to normalize into `brand/` and update
   references, and whether the user wants to approve the screens before saving
   ([design](~/.tailor/app/core/design.md)).
4. **Acceptance criteria**: propose them as numbered Given/When/Then criteria (`AC-1`, `AC-2`, …) in plain
   words; for 1 criterion show full detail directly, and for 2+ criteria offer a condensed list (approve
   all or adjust specific items) vs. one-by-one review ([interventions](~/.tailor/app/core/interventions.md)).
5. **Threat modeling**, only when the feature touches sensitive data, money or authentication
   (`owasp-secure-coding` → threat modeling); apply the same 1-item vs. condensed/one-by-one choice when
   2+ threats/mitigations apply.
6. **Pending items**: if `project.md` → Pending lists inherited warnings or readability debt, suggest fixing
   part of it in this feature (only in the areas the feature touches) and ask.

**Design and delivery changes**: if the feature needs a new technology, a new architectural element or a
new design pattern, or changes an existing one, follow the global and project skills and ask one question
per decision. New technology → check `$TAILOR_HOME/preferences.json` → `skillCatalog` (asking once if
unset; resolve from `$TAILOR_HOME/skill-catalog/` only when `true`;
[skill-catalog](~/.tailor/app/core/skill-catalog.md)), then find, vet, optionally cache, and present
level 2 skills as in `tailor-new-project` step 3.
Every approved change gets an ADR. If the feature introduces or changes delivery, code hosting, CI, or
open-source distribution and relevant repository settings are still undecided
([migrations](~/.tailor/app/core/migrations.md)), confirm them one question at a time in plain outcome
terms.

**Breaking data changes**: if the feature changes or removes existing data, deliver a backup and migration
guide for where the project runs before executing ([safety](~/.tailor/app/core/safety.md)).

Summarize and ask for one confirmation.

## 3. Plan → 4. Execution → 5. Review

Follow [pipeline](~/.tailor/app/core/pipeline.md) and the routing in [skills](~/.tailor/app/core/skills.md).
Every task loads the exemplar ([readability](~/.tailor/app/core/readability.md)). Features with screens follow
[design](~/.tailor/app/core/design.md): design direction in the plan, design skills in execution, the visual
review gate, and the user's screen approval before saving when they asked for it.

**Exemplar**: if `state.json` → `exemplar` is `null`, this feature becomes the exemplar. After every gate
passes, write `.tailor/exemplar.md` (one file per layer) and set `state.json` → `exemplar`. When the
project was adopted (`initializedBy: tailor-adopt-project`), then compare the existing code with the style
skills, the universal rules and the exemplar and write the readability debt list into `project.md` →
Pending, setting `pending.readabilityDebt`.

## 6. Save

1. Write `features/<slug>.md` (including numbered `AC-N` acceptance criteria and the completed
   `## Verification` ledger verified by the `plan`-tier review); prepend the feature (with today's date) to
   the top of `project.md` → `## Features` (most recently created/changed first) and add a row to
   `project.md` → `## History`; update business
   skills (add or enrich); update Pending counters if debt was paid; refresh `README.md` per
   [project-readme.md](~/.tailor/app/core/project-readme.md) (required when the first feature lands,
   and whenever installation, quickstart, examples, or delivered claims change — never claiming a
   published release before one exists); backfill any missing additive `.tailor/` fields per
   [migrations](~/.tailor/app/core/migrations.md) (and refresh `docs/repository.md` only if repository
   policy was confirmed or updated).
2. Commit and push: `feat: <feature in a few words>`.
3. Delete `.tailor/session/` and tell the user what changed and how to try it.
