---
name: tailor-adopt-project
description: Brings an existing (brownfield) project under Tailor. Maps the whole codebase — stack, architecture, business summary and features — confirms each finding with the user one at a time, and creates the same project memory and skills as a new project, without scaffolding. Use when the user wants Tailor to manage a project that already has code.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-adopt-project

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

1. Read `~/.tailor/app/core/README.md`, every file it lists, and the policies skill.
2. Identify the running tool. If `.tailor/session/lock.json` exists, follow resume first.
3. If `.tailor/state.json` already has `initialized: true`, the project is already managed; run the `tailor`
   entry point logic instead. Stop.
4. Create the lock and checkpoint.

## 1. Map (autonomous)

Low-tier scouts read; the high tier synthesizes (`audit-context-building` helps). Produce a draft of:

- **Stack**: languages, frameworks, libraries, versions, build tools, test frameworks; which versions are not
  the latest LTS (or STS) and which are beta/RC.
- **Architecture**: structure, layers or modules, patterns in use, conventions already followed.
- **Business summary**: what the product does, inferred from code, docs and names.
- **Features**: one line each, with the modules that implement them.
- **Design** (projects with screens): the current look (colors, typefaces, spacing, components) as a
  draft `.tailor/design.md` ([design](~/.tailor/app/core/design.md)).
- **Platforms, environments, delivery**: what the CI and deploy files show; repository remote and host.
- **Community files**: when the project is open source, check what already exists as described in [open-source.md](~/.tailor/app/core/open-source.md).
- **Quality**: current warnings count with warnings treated as errors, formatter and analyzers present,
  test status, scanners present.

## 2. Confirm (interview)

**Exactly one question per message**, never several in one message, each with a recommendation when there are options; checkpoint after each answer:

1. Profile (layperson or professional). Recommend layperson unless the user's own words already show
   technical background.
2. Confirm or correct each section of the draft, one at a time, starting with the business summary.
3. Product purpose (license suggestion), product languages, environments — when the code does not answer
   them. Offer the missing community files for a confirmed open-source project as described in
   [open-source.md](~/.tailor/app/core/open-source.md).
4. Design (projects with screens): keep the current look for future screens, or give references (link or
   attachment) for a new direction.

## 3. Skills

- Level 2: find, vet and present technology and style skills exactly as `tailor-new-project` step 3, for
  the stack actually in use.
- Level 3: write business skills from the confirmed business summary and features.

## 4. Inherited warnings

Do **not** switch warnings to errors in one go. Record the current count as the baseline in
`state.json` → `pending.warningsBaseline` and in `project.md` → Pending. Configure the build so no new
warning is accepted, and every add/change suggests reducing the baseline until it reaches zero; then
warnings become errors. Missing formatter, analyzers or scanners → propose adding them, one question each.

## 5. Save

1. Write `state.json` (`initialized: true`, `initializedBy: tailor-adopt-project`, `exemplar: null`),
   `project.md`, `features/<slug>.md` for each confirmed feature, ADRs for the existing key decisions
   (marked as recorded at adoption), and the bridges from `~/.tailor/app/templates/bridges/` (merge with
   existing instruction files instead of overwriting them; ask if unsure), and `design.md` when the project
   has screens.
2. Create any approved missing community files and append `~/.tailor/app/templates/project/gitignore.fragment` to `.gitignore`.
3. Commit and push: `chore: adopt project with tailor`.
4. Delete `.tailor/session/`. Tell the user that the next `tailor-add-feature` becomes the project's
   exemplar, after which Tailor lists the readability debt to fix gradually.
