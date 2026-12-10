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

1. **Profile** (always asked): is the user a layperson in technology or a professional? Recommend layperson
   unless the user's own words already show technical background; explaining too simply is the safer mistake.
2. **Business**: goal, audience, problem, restrictions. Follow up only until you can explain the business in
   three sentences. Do not collect a feature list.
3. **Volume**: users, transactions, data size, growth expectation. This guides architecture and services.
4. **Environments**: only local and production, or more (for example development, staging, production)?
5. **Product purpose and license** (always asked, even for a small or personal project): commercial closed source, open source, internal use, … → suggest the most fitting
   license and the protection level of a remote repository (private or public, protected main branch).
   For open source, use [open-source.md](~/.tailor/app/core/open-source.md) to offer missing community files
   during the interview.
6. **Product languages**: one or several? Several → internationalization in the architecture from the start.
7. **Platforms**: web, mobile, desktop, API, CLI (one or more).
8. **Brand and references**: the brand (always asked: existing, created by Tailor, approved now or at the
   end of the interview) and, when platforms include web, mobile or desktop, references by link or
   attachment, one question each, as in [design](~/.tailor/app/core/design.md).
9. **Technologies**: ask whether Tailor may suggest them or the user will specify. Either way, decide
   **one at a time**, only what the business needs: backend, frontend, database, messaging, cache,
   object storage, observability (proportional to the business), … For each: recommendation, why it
   fits the business and volume, main alternative, approval. Versions follow LTS → STS → never beta/RC.
   Recommend the version the policy picks, never the one already on the computer (for example a Python
   that came with the operating system); an older installed version is updated in step 5, with approval.
10. **Architecture**: same flow, one decision at a time (for example modular monolith, clean architecture,
   vertical slices, DDD, microservices), justified by volume and team. Prefer architectures with
   well-documented use cases for this volume.
11. **Delivery** (always asked): worded for the profile — static hosting (for example GitHub Pages), a VPS,
    or a cloud (AWS, Azure, GCP, …).
12. **Repository**: run `git remote -v`. No remote → warn that nothing will be pushed and the code stays
    only on this computer. Remote → record the host for the CI file ([git](~/.tailor/app/core/git.md)).
13. **Load testing**: offer it as an optional stack only when the volume justifies it.

Stop criterion: the brand is settled and you can choose technology, architecture and delivery. Summarize every decision and ask
for one confirmation.

## 3. Project skills (level 2) and business skills (level 3)

1. For each technology and for the code style of each language/framework, find skills following
   [skills](~/.tailor/app/core/skills.md): official owner only, otherwise generate from the latest official docs;
   vet the whole folder; pin the version.
2. Present each skill to the user, one at a time: source, what it is for in plain words, why the project
   needs it. Wait for the answer to each one; a skill the user did not accept in this conversation is never
   stored, even a generated one. Store accepted ones in `.tailor/skills/tech/` or `.tailor/skills/style/` with `SOURCE.md`.
   Skills without an open license: reference only, exported to `.tailor/skills/local/`.
3. Every style skill follows the mandatory format in [readability](~/.tailor/app/core/readability.md).
4. Write the business skills in `.tailor/skills/business/` from the business summary: goal, glossary,
   business rules, main entities.

## 4. Plan

Delegate to the high tier: scaffold tasks, including any approved community files, in
`.tailor/session/plan.md` ([pipeline](~/.tailor/app/core/pipeline.md)).
With screens, the plan starts with the design direction (tokens, wireframes, signature), checked against the
references and the generic defaults before any code ([design](~/.tailor/app/core/design.md)).

## 5. Scaffold (execution)

1. **Toolchains**: for each tool needed, installed and current → continue; outdated → explain the impact and
   ask to update; missing → ask to install. Follow [safety](~/.tailor/app/core/safety.md) for administrator rights.
2. Generate the solution and projects for the chosen architecture with the technology's official
   generators, install packages at LTS versions, commit lockfiles.
3. Configure: warnings as errors everywhere, the formatter and analyzers from the style skills (every style
   rule as an error), the test frameworks, OSV-Scanner and gitleaks in a local git hook, axe-core tests for
   web frontends, internationalization when several languages were chosen, observability basics and a
   health check per service.
4. **CI file** for the recorded host (GitHub Actions, GitLab CI, …): formatter check, build with warnings
   as errors, tests, analyzers, OSV-Scanner, gitleaks. No API calls to the host.
5. **Deploy pipeline file** for the chosen delivery target and `docs/deploy.md` from
   `~/.tailor/app/templates/project/deploy-guide.md`, written for the user's profile. Never create accounts,
   handle credentials or deploy.
6. **Scaffold only.** Do not write sample features, example code or any behavior the user described,
   even when it is small enough to fit in the scaffold. The scaffold builds, runs and has empty test suites;
   the first feature arrives through `tailor-add-feature` and becomes the exemplar. If the user described a
   first feature, record it in `project.md` under the next steps and name it in the final message.
7. Append `~/.tailor/app/templates/project/gitignore.fragment` to `.gitignore`.
8. Create the approved missing community files using [open-source.md](~/.tailor/app/core/open-source.md).
9. Commit the brand files in `brand/` and generate the platform icons from `brand/icon.svg` (favicon, app
   icons). With screens: write `.tailor/design.md` (and copy attached references into
   `.tailor/design/references/`) and put the tokens in the project's theme (CSS variables or the platform's
   theme file). No sample screens.

## 6. Review

Run the gates in [pipeline](~/.tailor/app/core/pipeline.md) on the scaffold (the build, analyzers and empty test
suites must pass with zero warnings).

## 7. Save

1. Write `.tailor/state.json` (`initialized: true`, profile, platforms, environments, repository, saveMode
   `main`), `project.md`, one ADR per approved technology and architecture decision, and the bridges
   (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`) from
   `~/.tailor/app/templates/bridges/`.
2. Commit and push ([git](~/.tailor/app/core/git.md)): `feat: scaffold <project name>`.
3. Delete `.tailor/session/`.
4. Tell the user what exists now, how to run it locally, where the deploy guide is, and that the next step
   is `tailor-add-feature`.
