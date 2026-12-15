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

`execute`-tier workers read; the `plan` tier synthesizes (`audit-context-building` helps). Produce a draft of:

- **Stack**: languages, frameworks, libraries, versions, build tools, test frameworks; which versions are not
  the latest LTS (or STS) and which are beta/RC.
- **Architecture**: structure, layers or modules, patterns in use, conventions already followed.
- **Business summary**: what the product does, inferred from code, docs and names.
- **Features**: one line each, with the modules that implement them.
- **Design and brand**: discover where existing logo, icon, and Open Graph assets already live
  (`brand/`, `public/`, `assets/`, `static/`, HTML/manifest references) without moving or deleting them;
  for projects with screens, also map the current look (colors, typefaces, spacing, components) as a
  draft `.tailor/design.md` ([design](~/.tailor/app/core/design.md)).
- **Platforms, environments, delivery, and repository**: who uses the product and how they get it, what
  the CI and deploy files show (including whether validation is separated from deploy and how CI
  actions/images are pinned), git remote, code host/provider, detected `defaultBranch` (never assuming
  `main`), whether code hosting and product hosting differ, and any existing clues on visibility,
  collaboration, or branch protection.
- **Community files and README**: inspect the existing `README.md` (structure, audience, wording to
  preserve) per [project-readme.md](~/.tailor/app/core/project-readme.md); when the project is open
  source, check what community files already exist as described in
  [open-source.md](~/.tailor/app/core/open-source.md).
- **Quality**: current warnings count with warnings treated as errors, formatter and analyzers present,
  test status, scanners present.

## 2. Confirm (interview)

**Exactly one question per message**, never several in one message, each with a recommendation when there are options; checkpoint after each answer:

1. Profile (machine preference, asked once): check `$TAILOR_HOME/preferences.json` → `profile` first
   ([interventions](~/.tailor/app/core/interventions.md)). Reuse it if already set; ask only if unset
   (recommend layperson unless the user's own words already show technical background) and save it to
   `$TAILOR_HOME/preferences.json`.
2. Optional MCP integrations (machine preference, asked once): check `$TAILOR_HOME/mcp-state.json` →
   `prompted` ([mcp](~/.tailor/app/core/mcp.md)). Reuse if already `true`; only on the first project (or
   first project after upgrading), ask once in plain words whether to enable optional Chrome DevTools MCP
   (`chrome-devtools`, noting it can be toggled anytime with `tailor-preferences`), running
   `tailor __mcp enable chrome-devtools` if accepted or `tailor __mcp mark-prompted` if declined.
3. Confirm or correct each section of the draft, one at a time, starting with the business summary.
4. Product purpose (license suggestion), product languages, environments, delivery (who uses the product
   and how they get it), and code repository context — when the code does not answer them. If the remote
   is absent, ambiguous, or on an unrecognized provider, clarify where the code lives. For non-local
   repositories with incomplete evidence, confirm repository visibility (`public` vs. `private`) and
   collaboration (`solo` vs. `team`), one question at a time, adapted to `profile` and keeping
   open-source license, visibility, and product availability distinct. Offer the missing community files
   for a confirmed open-source project as described in [open-source.md](~/.tailor/app/core/open-source.md).
   Recommend repository protections and the matching `saveMode` (`main` for direct saves to
   `defaultBranch` remains the default; recommend `branch` when policy calls for protecting
   `defaultBranch` or using PRs/MRs) in the confirmation summary so you decide together with the user,
   speaking in outcomes rather than filenames ([git](~/.tailor/app/core/git.md)).
5. Brand and design: confirm the discovered existing brand paths (preserving them at adoption so nothing
   breaks; non-standard paths outside `brand/` can be migrated into `brand/` later when a feature touches
   that area). If brand assets are missing (or lack a needed icon, theme variant, or social image), ask
   whether to keep as-is, provide copies in `brand/`, or let Tailor generate the missing asset with
   explicit approval ([design](~/.tailor/app/core/design.md)). For projects with screens, also confirm
   whether to keep the current look for future screens or give references (link or attachment) for a new
   direction.

## 3. Skills

- Level 2: check `$TAILOR_HOME/preferences.json` → `skillCatalog` (asking once if unset), then find, vet,
  optionally cache (open-license tech skills only when `skillCatalog` is `true`), and present technology
  and style skills (full detail for 1 skill; condensed vs. one-by-one choice for 2+ skills) exactly as
  `tailor-new-project` step 3, for the stack actually in use.
- Level 3: write business skills from the confirmed business summary and features.

## 4. Inherited warnings

Do **not** switch warnings to errors in one go. Record the current count as the baseline in
`state.json` → `pending.warningsBaseline` and in `project.md` → Pending. Configure the build so no new
warning is accepted, and every add/change suggests reducing the baseline until it reaches zero; then
warnings become errors. Missing formatter, analyzers, scanners, or credential-free CI validation →
propose adding them, one question each, following [ci](~/.tailor/app/core/ci.md) for any new CI config.

## 5. Save

1. Write `state.json` (`initialized: true`, `initializedBy: tailor-adopt-project`, `readmeAudience`,
   full `repository` details including `remote`, `host`, `provider`, `defaultBranch`, `visibility`,
   `collaboration`, and `protection`, `brand` with actual recorded paths and `themeModes`, plus the
   confirmed `saveMode`, and `exemplar: null`),
   `project.md`, `features/<slug>.md` for each confirmed feature, ADRs for the existing key decisions
   (marked as recorded at adoption), and the bridges from `~/.tailor/app/templates/bridges/` (merge with
   existing instruction files instead of overwriting them; ask if unsure), and `design.md` when the project
   has screens.
2. Create any approved missing community files, preserve useful existing `README.md` wording and
   structure while updating only inaccurate or missing pieces per
   [project-readme.md](~/.tailor/app/core/project-readme.md), and append
   `~/.tailor/app/templates/project/gitignore.fragment` to `.gitignore`.
   When `repository.host` is not `"none"`, write `docs/repository.md` from
   `~/.tailor/app/templates/project/repository-guide.md` tailored to the user's `profile`, provider,
   `defaultBranch`, and confirmed protection policy (preserving or updating any existing equivalent guide
   carefully).
3. Commit and push following [git](~/.tailor/app/core/git.md): `chore: adopt project with tailor`.
4. Delete `.tailor/session/`. Point the user to the repository protection guide when generated (noting if
   checks must run once before being made required), and tell them that the next `tailor-add-feature`
   becomes the project's exemplar, after which Tailor lists the readability debt to fix gradually.
