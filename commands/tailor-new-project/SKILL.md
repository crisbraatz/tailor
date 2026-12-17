---
name: tailor-new-project
description: Starts a new software project from an empty branch with Tailor. Interviews the user about the business, platforms, technologies, architecture and delivery one question at a time, finds official project skills, and scaffolds the solution with quality gates, CI and a deploy pipeline. Use when the user wants to start a new project, product or app from scratch.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-new-project

Follow [command startup](~/.tailor/app/core/start.md) before loading the rest of this command.

## 0. Start

1. Read `~/.tailor/app/core/README.md` and every file it lists, and the policies skill.
2. Identify the running tool ([tiers](~/.tailor/app/core/tiers.md)).
3. If `.tailor/session/lock.json` exists, follow [resume](~/.tailor/app/core/resume.md) before anything else.

## 1. Guard

- The current branch may contain root `.git*` files and existing community files listed in
  [open-source.md](~/.tailor/app/core/open-source.md). A `.github/` folder is allowed when it contains
  only those community files or templates. Workflows, application code and other files block the command.
- Blocked → explain which files block it and suggest `tailor-adopt-project` instead. Stop.
- Create `.tailor/session/` with `lock.json` and `checkpoint.json`.

## 2. Interview

**Exactly one question per message**, never several in one message, each with a recommendation when there are options; checkpoint after each answer ([interview](~/.tailor/app/core/interview.md)). Order:

1. **Profile** (machine preference, asked once): check `$TAILOR_HOME/preferences.json` → `profile` first
   ([interventions](~/.tailor/app/core/interventions.md)). If already set, reuse it without asking again.
   Only if unset, ask whether the user is a layperson in technology or a professional (recommend layperson
   unless the user's own words already show technical background) and save it to
   `$TAILOR_HOME/preferences.json`.
2. **Optional MCP integrations** (machine preference, asked once): check `$TAILOR_HOME/mcp-state.json`
   → `prompted` ([mcp](~/.tailor/app/core/mcp.md)). If already `true`, skip without asking again. Only on
   the first project (or first project after upgrading to this version), ask once in plain words whether to
   enable the optional Chrome DevTools MCP (`chrome-devtools`, for live browser inspection; recommend
   skipping unless they want live browser inspection now, noting it can be toggled anytime with
   `tailor-preferences`). If accepted, run `tailor __mcp enable chrome-devtools` and note that a new AI
   session will pick up the browser tools; if declined, run `tailor __mcp mark-prompted`.
3. **Business**: goal, audience, problem, restrictions. Reuse any unambiguous facts already stated in the
   user's opening prompt without re-asking them ([interview](~/.tailor/app/core/interview.md)). Follow up
   only until you can explain the business in three sentences. Do not collect a feature list.
4. **Volume**: users, transactions, data size, growth expectation. This guides architecture and services.
5. **Environments**: for simple, solo, static-site, or CLI projects with low volume, default to `local`
   and `production` (confirmed in the final summary) without a separate question. Ask a dedicated
   environments question (for example `development`, `staging`, `production`) only for server/API products
   with medium-high volume, a team, or when the user mentions staging/testing environments.
6. **Product purpose and license** (always asked, even for a small or personal project): commercial closed
   source, open source, internal use, personal, … → suggest the most fitting license. Keep product
   purpose and license distinct from repository visibility and product availability (explain the
   difference in plain words for a layperson). For open source, use
   [open-source.md](~/.tailor/app/core/open-source.md) to offer missing community files during the
   interview.
7. **Product languages**: one or several? Several → internationalization in the architecture from the start.
8. **Platforms**: web, mobile, desktop, API, CLI (one or more).
9. **Brand and references**: the brand (always asked: existing brand placed as copies in `brand/` and
   normalized, or created by Tailor with immediate 3-option logo approval followed by final `brand/`
   assets — never HTML previews) and, when platforms include web, mobile or desktop, references by link
   or attachment, one question each, as in [design](~/.tailor/app/core/design.md).
10. **Technologies**: ask whether Tailor may suggest them or the user will specify. Either way, decide
   **one at a time**, only what the business needs: backend, frontend, database, messaging, cache,
   object storage, observability (proportional to the business), … For each: recommendation, why it
   fits the business and volume, main alternative, approval. Versions follow LTS → STS → never beta/RC.
   Recommend the version the policy picks, never the one already on the computer (for example a Python
   that came with the operating system); an older installed version is updated in step 5, with approval.
11. **Architecture**: same flow, one decision at a time (for example modular monolith, clean architecture,
   vertical slices, DDD, microservices), justified by volume and team. Prefer architectures with
   well-documented use cases for this volume.
12. **Delivery** (always asked): start with **who can use the product and how they get it** (for example
    anyone on the web, signed-in customers, internal team, or a downloadable app/package), then settle
    where the product will run (static hosting such as GitHub Pages, a VPS, a cloud provider, package
    registry, or local), worded for the user's `profile` without jargon for a layperson.
13. **Code repository, visibility, and collaboration**: first inspect `git remote -v` and the default
    branch ([git](~/.tailor/app/core/git.md)) without asking unnecessarily.
    - **Where the code will live**: if a single clear remote already exists on a recognized provider,
      record it. If the remote is absent, multiple/ambiguous, or on an unrecognized provider, ask **one
      plain-language question** about where the code will live (GitHub, GitLab, another/self-hosted
      provider, or local-only on this computer). For a layperson, explain what each option means and
      warn clearly if the code will stay only on this computer without remote backup.
    - **Who can see the code and who will work on it**: when the repository is not local-only and
      evidence is incomplete, confirm repository visibility (`public` vs. `private`) and collaboration
      (`solo` vs. `team`), one question at a time, in plain words for a layperson. Never infer
      visibility or open-source licensing from product availability alone.
    - **Protections and save mode**: saving directly to the integration branch (`saveMode: "main"`) remains the
      default. Based on visibility, solo/team collaboration, open-source intent, and delivery needs,
      derive plain-language protection recommendations mapped to the actual provider and plan, and
      recommend `branch` mode when the policy calls for protecting the integration branch or using PRs/MRs
      ([git](~/.tailor/app/core/git.md)). Present the recommended protections and save mode in the
      final summary to decide together with the user (speaking in outcomes, never narrating filenames;
      the user can always accept or keep direct saves to the integration branch).
14. **Load testing**: offer it as an optional stack only when the volume justifies it.

Stop criterion: the brand is settled and you can choose technology, architecture, delivery, and
repository policy. Derive `readmeAudience` from the answers already given (asking one focused follow-up
only if the README's primary reader remains ambiguous; see
[project-readme.md](~/.tailor/app/core/project-readme.md)). Summarize every decision — including code
host, default branch, visibility, recommended protections, and save mode — and ask for one confirmation.

## 3. Project skills (level 2) and business skills (level 3)

1. **Local catalog opt-in** (machine preference, asked once): check `$TAILOR_HOME/preferences.json` →
   `skillCatalog` ([interventions](~/.tailor/app/core/interventions.md)). If unset, ask once whether
   Tailor may store and reuse vetted open-license technology skills across projects on this computer, and
   save the answer in `$TAILOR_HOME/preferences.json`.
2. For each technology, check `$TAILOR_HOME/skill-catalog/` when `skillCatalog` is `true`
   ([skill-catalog](~/.tailor/app/core/skill-catalog.md)) first before reading documentation or generating
   from scratch; for misses, stale entries (`> 30 days`), when `skillCatalog` is `false`, and for the code
   style of each language/framework, follow [skills](~/.tailor/app/core/skills.md): official owner only,
   otherwise read live official docs for the exact latest LTS/STS release; vet the whole folder; pin the
   version. Store newly vetted open-license technology skills atomically in the local catalog only when
   `skillCatalog` is `true` (never style, business, restricted licenses, or secrets).
3. Present skills for explicit approval ([interventions](~/.tailor/app/core/interventions.md)):
   - **1 skill**: present full details (source, what it is for in plain words, why the project needs it,
     noting if already verified in the local catalog or if offline freshness could not be checked) and
     wait for approval.
   - **2+ skills**: announce upfront when any proposed skills are already verified in the local catalog,
     then offer a choice between a **condensed list (all at once)** (approve all or exclude items) and
     **one by one with full details**. Never persist this review-style choice across projects.
   A skill the user did not explicitly accept in this conversation is never stored in the project, even a
   generated or cached one. Store accepted ones in `.tailor/skills/tech/` or `.tailor/skills/style/` with
   `SOURCE.md` (and `## References` when generated). Skills without an open license: reference only,
   exported to `.tailor/skills/local/` (never placed in the local catalog).
4. Every style skill follows the mandatory format in [readability](~/.tailor/app/core/readability.md).
5. Write the business skills in `.tailor/skills/business/` from the business summary: goal, glossary,
   business rules, main entities.

## 4. Plan

Delegate to the `plan` tier: scaffold tasks, including any approved community files, in
`.tailor/session/plan.md` ([pipeline](~/.tailor/app/core/pipeline.md)).
With screens, the plan starts with the design direction (tokens, wireframes, signature), checked against the
references and the generic defaults before any code ([design](~/.tailor/app/core/design.md)).

## 5. Scaffold (execution)

1. **Toolchains**: for each tool needed, installed and current → continue; outdated → explain the impact and
   ask to update; missing → ask to install. Follow [safety](~/.tailor/app/core/safety.md) for administrator rights.
2. Generate the minimum runnable solution and projects for the chosen architecture with the technology's
   official generators, install packages at LTS versions, commit lockfiles, and verify a clean locked
   install plus startup or build check ([ci](~/.tailor/app/core/ci.md)).
3. Configure: warnings as errors everywhere, the formatter and analyzers from the style skills (every style
   rule as an error), the test frameworks (using the runner's documented empty-suite mode or a single
   minimal startup/health-check smoke test when the runner fails without tests — never product behavior),
   OSV-Scanner and gitleaks in a local git hook, axe-core tests for web frontends, internationalization
   when several languages were chosen, observability basics and a health check per service.
4. **CI file** for the recorded **code host** (`repository.host`: GitHub Actions, GitLab CI, …), even
   when the product deploys to a different platform (for example a GitHub Pages site whose source lives
   on GitLab or another provider still gets CI guidance/config for the source provider), following
   [ci](~/.tailor/app/core/ci.md):
   - Credential-free validation only (formatter check, clean locked install, build with warnings as
     errors, tests, analyzers, OSV-Scanner, gitleaks — using the exact commands verified locally).
   - Model `push` on the integration branch, PR/MR events, least-privilege permissions, fork safety,
     and supported runners; validate the generated config before saving.
   - Resolve current stable compatible CI action, plugin, reusable job, container, and runner versions at
     generation time and pin them with the safest provider-native mechanism (verified full commit SHA +
     version comment for GitHub Actions, digest for containers), recording any compatibility exception.
   - Skip hosted CI files for local-only repositories (`host = "none"`); for an unknown host, keep CI
     guidance provider-neutral until the provider is confirmed. No direct API calls to the host.
5. **Deploy pipeline file** separated from credential-free validation so missing deploy secrets never
   fail the first validation CI run, plus `docs/deploy.md` from
   `~/.tailor/app/templates/project/deploy-guide.md`, written for the user's profile. Always write `docs/repository.md` from
   `~/.tailor/app/templates/project/repository-guide.md`, tailored to the user's profile, provider,
   the integration branch, and confirmed protection policy (including when checks must run once before they can
   be made required). Surface required accounts, runners, permissions, or secrets only when they matter
   and cannot be inferred. Never create accounts, change repository permissions, handle credentials, or
   deploy.
6. **Scaffold only.** Do not write sample features, example code or any behavior the user described,
   even when it is small enough to fit in the scaffold. The scaffold installs cleanly from its lockfile,
   builds, runs, and passes its test command (via empty-suite mode or one startup/health-check smoke
   test); the first feature arrives through `tailor-add-feature` and becomes the exemplar. If the user
   described a first feature, record it in `project.md` under the next steps and name it in the final
   message.
7. Append `~/.tailor/app/templates/project/gitignore.fragment` to `.gitignore`.
8. Create the audience-first scaffold `README.md` following
   [project-readme.md](~/.tailor/app/core/project-readme.md) (lead with product/library outcome, honest
   current availability, verified next action, planned capabilities visibly separate, links to existing
   guides, and open-source badges in order omitting unavailable ones), plus any approved missing
   community files using [open-source.md](~/.tailor/app/core/open-source.md).
9. Commit the approved brand assets in `brand/` (recorded in `state.json` → `brand`) and generate the
   platform icons (favicon, app icons) from the recorded icon path, plus wire the recorded logo and
   `brand/<project-slug>.png` Open Graph image into `README.md` and site metadata where available.
   With screens: write `.tailor/design.md` (and copy attached references into `.tailor/design/references/`)
   and put the tokens in the project's theme (respecting `brand.themeModes: "single"` when brand
   guidelines restrict theme switching). No sample screens.

## 6. Review

Run the gates in [pipeline](~/.tailor/app/core/pipeline.md) and the scaffold parity and CI config checks
in [ci](~/.tailor/app/core/ci.md): clean locked install, startup/build check, formatter, analyzers,
first-run test command, OSV-Scanner, and gitleaks must all pass locally with zero warnings using the
exact commands configured in CI.

## 7. Save

1. Write `.tailor/state.json` (`initialized: true`, `profile`, `readmeAudience`, `platforms`,
   `environments`, full `repository` details including `remote`, `host`, `provider`, `defaultBranch`, optional `baseBranch`,
   `visibility`, `collaboration`, and `protection`, `brand` with actual recorded asset paths and
   `themeModes`, plus the confirmed `saveMode` — `main` by default, or `branch` when confirmed for a
   protected/PR workflow), `project.md`, one ADR per approved technology and architecture decision, and
   the bridges (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`) from
   `~/.tailor/app/templates/bridges/`.
2. Commit and push directly on the integration branch ([git](~/.tailor/app/core/git.md)): `feat: scaffold
   <project name>` (even when `saveMode` is `branch`, the initial greenfield scaffold saves directly on
   the integration branch, falling back to `tailor/project/<slug>` only if pre-existing remote protection
   rejects the push; subsequent commands follow the recorded `saveMode`).
3. When a remote push succeeded and host checks are observable, follow the first validation run and
   diagnose any in-scope failure or report external blockers per [ci](~/.tailor/app/core/ci.md);
   otherwise record the verified local parity result and label remote CI status as unverified (or not
   applicable for local-only repositories).
4. Delete `.tailor/session/`.
5. Tell the user what exists now, how to run it locally, the verified local/remote CI status, where the
   deploy guide is, where the repository protection guide is (when generated, noting if checks must run
   once before being made required), and that the next step is `tailor-add-feature`.
