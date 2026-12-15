---
name: tailor-change-feature
description: Changes or fixes an existing feature in a project managed by Tailor. First confirms which existing feature is affected (people often describe a change as something new), then interviews, plans, implements, reviews and saves autonomously. Use when the user wants to modify, adjust or fix something the product already does.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-change-feature

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

Same as `tailor-add-feature` step 0.

## 1. Guard and classification

- `initialized: true` is required (otherwise suggest new or adopt project).
- **Classify before interviewing (index-first, Top 10 recent)**: read ONLY `project.md` → `## Features`
  (ordered most recently created or changed first) — never open every file under `features/`.
  - **1 exact unambiguous match** (the user already named the single matching feature): acknowledge it in
    the opening line and move directly to the first interview question without wasting a confirmation turn.
  - **Missing or ambiguous target**: show all features if there are `<= 10`, or the **Top 10 most recent**
    features (plus any keyword matches) if there are `> 10`, with a clear note that the user can name or
    describe an older feature to look it up. Ask one question to confirm which feature is meant.
  - None matches and it is something new → explain kindly and switch to `tailor-add-feature`.
  - It is a removal → switch to `tailor-remove-feature`.
- Only **after** the target feature is identified, read `features/<slug>.md`, the related code, the
  project skills and the exemplar.
- Create the lock and checkpoint.

## 2. Interview

**Exactly one question per message**, never several in one message, each with a recommendation when there are options; checkpoint after each answer:

1. **Today vs. desired**: confirm how it works today (from `features/<slug>.md` and the code) and what
   should be different. For a bug: what happens, what should happen, how to reproduce.
2. **Flow changes**: only the steps that change.
3. **Screens**, when the change touches anything users see: which screens, whether they follow
   `.tailor/design.md` or need references (link or attachment), whether any adopted non-standard brand
   assets outside `brand/` fall within this change's scope to normalize into `brand/` and update
   references, and whether the user wants to approve the screens before saving
   ([design](~/.tailor/app/core/design.md)).
4. **Acceptance criteria**: which existing `AC-N` criteria change and which are added; for 1 item show
   full detail directly, and for 2+ items offer condensed vs. one-by-one review
   ([interventions](~/.tailor/app/core/interventions.md)).
5. **Threat modeling** when the change touches sensitive data, money or authentication (same 1-item vs.
   condensed/one-by-one choice when 2+ threats/mitigations apply).
6. **Pending items**: suggest fixing part of the inherited warnings or readability debt in the touched area.

Design changes, delivery/repository changes, new technologies and breaking data changes follow the same
rules as `tailor-add-feature` (one decision per question, level 2 skills, ADRs, backup and migration
guide, and confirming undecided repository settings only when relevant).

Summarize and ask for one confirmation.

## 3–5. Plan, execution, review

Follow [pipeline](~/.tailor/app/core/pipeline.md). Bugs start with a failing test that reproduces them. Changes to
screens follow [design](~/.tailor/app/core/design.md), including the screen approval before saving when the user
asked for it. If the
project has no exemplar yet, this change does not create one; the next `tailor-add-feature` does.

## 6. Save

1. Update `features/<slug>.md` (with the change date, updated `AC-N` acceptance criteria, and the completed
   `## Verification` ledger verified by the `plan`-tier review), move the feature to the top of `project.md`
   → `## Features` with the new date (most recently changed first) and add a row to `project.md` →
   `## History`, update business
   skills, refresh `README.md` per [project-readme.md](~/.tailor/app/core/project-readme.md) when
   user-visible behavior, installation, quickstart, or examples changed (never claiming an unpublished
   release), and backfill any missing additive `.tailor/` fields per
   [migrations](~/.tailor/app/core/migrations.md) (refreshing `docs/repository.md` only if repository
   policy was confirmed or updated).
2. Commit and push: `fix: ...` for bugs, `feat: ...` for behavior changes, `refactor: ...` for debt work.
3. Delete `.tailor/session/` and tell the user what changed.
