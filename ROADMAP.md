# Tailor roadmap

This is the implementation backlog for the Tailor tool on `main`. Each checkbox can become a separate pull request. Create issues where discussion or ownership warrants one and link them here as they are opened. The promotional site follows its own backlog on `gh-pages`.

Baseline reviewed on December 9, 2026: Tailor 1.1.0 at `bedd0ba`. The priorities below favor a working first project, fewer avoidable interruptions, and maintainable changes across the supported tools.

| Order | Work | Dependency |
| --- | --- | --- |
| 10 | [Human intervention review](#10-human-intervention-review) | Use the inventory now and validate it as each workflow changes. |
| 15 | [Acceptance criteria verification ledger](#15-acceptance-criteria-verification-ledger) | Extend the review gate and feature record format. |
| 16 | [Per-task execution modes (`agent`, `pair`, `human`)](#16-per-task-execution-modes-agent-pair-human) | Align with the human intervention inventory and checkpoints. |
| 17 | [Parallel execution groups and independent diff review](#17-parallel-execution-groups-and-independent-diff-review) | Build on the two-tier delegation contract. |
| 18 | [Context size budgets for project memory and task briefings](#18-context-size-budgets-for-project-memory-and-task-briefings) | Keep long-lived `.tailor/` state and checkpoints compact. |
| 19 | [Quick project status overview in `tailor`](#19-quick-project-status-overview-in-tailor) | Reuse `.tailor/state.json`, `project.md`, and session lock state. |

## 10. Human intervention review

### Current intervention inventory

This inventory covers explicit interactions and user-owned steps in the tool branch at `bedd0ba`. Host prompts depend on machine settings and account permissions. CLI stop conditions without a decision are included where the user needs to act to proceed.

| Point in the flow | What the person does today | Source |
| --- | --- | --- |
| Installer and CLI prerequisites | Approve Git install or upgrade when missing or old. Respond to administrator or UAC requests where applicable. Confirm uninstall. After installation, follow shell/PATH instructions when needed. | [POSIX CLI](bin/tailor) · [PowerShell CLI](bin/tailor.ps1) · [Installers](install.sh), [PowerShell installer](install.ps1) |
| Tailor installation updates | A terminal update prompts the user to open a new terminal. Existing checkpoints can continue on their pinned version. An incompatible schema or unreadable snapshot may need a client refresh or current installer. | [README](README.md) · [Command startup](core/start.md) · [Migrations](core/migrations.md) |
| Entry, guard, and session recovery | Confirm the intended command when Tailor infers it. If a session is locked, choose resume or explicitly discard. On hosts without automatic model switching, confirm whether to switch or continue if a heavy command starts below the `plan` tier or on an ultra-extreme model (`astra`, `fable`, `carbon`). A nonempty scaffold target may require adoption instead. An already-managed project routes back to the entry point. Supply the AI tool identity if Tailor cannot detect it. Older project schemas ask for migration approval; newer additive settings backfill verifiable facts and undecided defaults and are confirmed only when pertinent. | [Entry](commands/tailor/SKILL.md) · [Resume](core/resume.md) · [Tiers](core/tiers.md) · [Migrations](core/migrations.md) · [New project](commands/tailor-new-project/SKILL.md) · [Adoption](commands/tailor-adopt-project/SKILL.md) |
| New-project interview | Answer profile, business and audience, volume, environments, product purpose/license, languages, platforms, brand/references, technology choice and approvals, architecture decisions, and delivery (who uses the product and how they get it). When the remote is absent, ambiguous, or unrecognized, confirm where the code will live; confirm visibility and solo/team collaboration when evidence is incomplete. Answer one focused follow-up only if the README's primary reader remains ambiguous. Consider load testing when warranted. Confirm the final summary, including recommended repository protections and save mode. | [New project](commands/tailor-new-project/SKILL.md) · [Interview](core/interview.md) · [Git](core/git.md) · [Project README](core/project-readme.md) |
| Open-source setup or adoption | Confirm open-source intent if unclear and decide which offered missing community files to add. Provide real project or maintainer details where needed for those files. | [Open-source setup](core/open-source.md) |
| Adoption | Confirm or correct mapped sections individually, starting with business. Fill gaps in purpose, languages, environments, delivery, and repository visibility or collaboration when evidence is incomplete. Choose whether to retain the current design or supply references. Consider missing gates one at a time, clarify uncertain merges of existing agent instructions, and confirm recommended repository protections and save mode. | [Adoption](commands/tailor-adopt-project/SKILL.md) · [Git](core/git.md) |
| Brand and design direction | Provide copies of existing brand assets in `brand/` (for Tailor to clean, validate, and normalize, confirming any missing icon, theme variant, or Open Graph image Tailor generates) or authorize Tailor to create the brand with immediate checkpointed approval of 3 simple logo options followed by confirmation of the final `brand/` assets. Confirm colors/typefaces. Supply design references or select a proposed direction when applicable. Check name availability before launch if needed. | [Design](core/design.md) · [Resume](core/resume.md) |
| Features | Confirm add-versus-change routing if ambiguous. Confirm current/desired behavior, scope, flow, and acceptance criteria. Approve each affected technology, architecture, or design-pattern decision and any suggested reduction of inherited debt. Confirm the interview summary. | [Add](commands/tailor-add-feature/SKILL.md) · [Change](commands/tailor-change-feature/SKILL.md) · [Interview](core/interview.md) |
| Feature removal and data | Confirm the feature, decide what happens to existing data and affected dependencies or screens, and explicitly approve the impact summary. Use the provided backup and migration instructions when the target environment requires owner action. | [Remove](commands/tailor-remove-feature/SKILL.md) · [Safety](core/safety.md) |
| Feature screens | Confirm affected screens and desired look or references. Decide whether to approve screens before saving. If requested, review real screenshots, explicitly approve or request changes, reconfirm changed criteria, and approve any design rules derived from feedback. | [Design](core/design.md) · [Pipeline](core/pipeline.md) |
| Level 2 skills and stack maintenance | Accept or decline proposed new skills individually, even generated skills. Approve the list of project skill refreshes with optional exclusions. Approve stack updates one at a time. Decide whether to continue with other upgrades after an item is reverted following two failed attempts. | [Skills](core/skills.md) · [Update project skills](commands/tailor-update-skills/SKILL.md) · [Update project stack](commands/tailor-update-stack/SKILL.md) |
| Plan, execution, and review | The confirmed interview is sufficient for planning. Toolchains that are missing or outdated, new machine-level operations, administrator rights, and host sandbox approvals may need authorization. After Tailor reaches its documented retry limit for failures, or when an observed remote CI run hits an external blocker, choose how to proceed using Tailor's diagnosis. Screen approval is the separate opt-in gate above. | [Pipeline](core/pipeline.md) · [CI parity](core/ci.md) · [Readability](core/readability.md) · [Safety](core/safety.md) · [Contributing](CONTRIBUTING.md) |
| Saving and collaborating | Supply missing Git name/email. Confirm or switch the save mode (direct saves to the default branch remain the default; branch mode is recommended for confirmation when repository policy protects the default branch or calls for PRs/MRs). In branch mode, open the PR/MR targeting the default branch. If a sandbox blocks Git or its hooks, run the prepared Git commands outside it and report back. Resolve access, authentication, policy, or connectivity failures if Tailor cannot push after retrying. A local-only repository gets an informational notice. | [Git](core/git.md) · [Save mode](commands/tailor-save-mode/SKILL.md) |
| External setup and releases | Create accounts, configure permissions and repository protection rules using the repository guide, enter credentials and CI secrets outside Tailor, and perform the first deployment where appropriate. When releasing Tailor, push an annotated SemVer tag on `main` so GitHub Actions verifies CI and publishes the release and installer checksums. | [Safety](core/safety.md) · [Deploy guide template](templates/project/deploy-guide.md) · [Repository guide template](templates/project/repository-guide.md) · [Releasing Tailor](CONTRIBUTING.md#releasing) |

### Follow-up tasks

- [ ] Walk every public agent command and CLI entry point with a technical user and a non-technical user. Record what triggers a stop, what the person needs to do, and where the checkpoint resumes. Include the normal flow and blocked paths for permissions, remote policy, tests, and installation updates. Distinguish decisions and approvals from notifications and client-imposed prompts.
- [ ] Prioritize fewer repeated fact questions, dependable use of already approved interview answers, and more informative recovery. Evaluate whether reused skills can be covered by an explicit project-level future preference while preserving consent. Keep generation-time brand approval, destructive decisions, machine permissions, and protected Git boundaries explicit. Use the observations to choose changes one at a time and compare interaction counts and recovery outcomes against the baseline.

## 15. Acceptance criteria verification ledger

Every feature already records agreed Given/When/Then acceptance criteria in `.tailor/features/<slug>.md`, yet a final review can still overlook an individual criterion or accept a verbal summary without concrete evidence. Require a concise, per-criterion verification table before saving. [Pipeline](core/pipeline.md) · [Feature template](templates/project/feature.md)

- [ ] Extend `templates/project/feature.md` and `core/pipeline.md` with a compact verification table mapping each agreed acceptance criterion to its verification method (automated test identifier or explicit human check for subjective visual, audio, or assistive-technology outcomes) and final status (`passed`, `failed`, or `pending`).
- [ ] Require the `plan`-tier review gate to confirm that every criterion has a verified `passed` entry backed by concrete evidence before allowing the Save step; any missing proof or `failed` item returns to execution under the existing two-attempt limit.
- [ ] Add static/fixture validation verifying that feature records catch missing criterion evidence and keep manual checks clearly distinguished from automated tests.

## 16. Per-task execution modes (`agent`, `pair`, `human`)

During execution, some tasks are fully autonomous while others genuinely need live collaboration (such as visual fine-tuning or hardware/simulator checks) or owner-only steps (such as setting up external accounts, entering CI secrets, or running a screen-reader pass). Declaring each task's execution mode during planning removes mid-run surprises for both laypersons and technical users. [Pipeline](core/pipeline.md) · [Resume](core/resume.md) · [Safety](core/safety.md)

- [ ] Add an explicit execution mode field (`agent`, `pair`, or `human`, defaulting to `agent`) to planned tasks in `.tailor/session/plan.md`, keeping it independent from the model tier (`plan` or `execute`).
- [ ] Define clear behavior for each mode: `agent` runs autonomously in a worker; `pair` runs interactively in the main session confirming state-changing steps with the user; `human` presents concise, profile-adapted steps and verification criteria and marks the task complete only after the user confirms.
- [ ] Summarize the planned mix upfront in plain language (for example, how many steps Tailor handles alone versus which steps involve the user) and checkpoint mode transitions cleanly in `.tailor/session/checkpoint.json` for cross-tool resume.

## 17. Parallel execution groups and independent diff review

Tailor already allows independent tasks to run in parallel and separates `execute` workers from `plan`-tier review. Formalizing dependency-based batches and independent diff verification improves speed and reliability without adding ceremony. [Pipeline](core/pipeline.md) · [Tiers](core/tiers.md)

- [ ] Require `.tailor/session/plan.md` to declare task dependencies explicitly and group independent tasks into ordered execution batches so parallel-capable AI tools run them concurrently while respecting prerequisites.
- [ ] Run an integration check between batches **only** when a batch executed two or more tasks in parallel (proving parallel outputs fit together cleanly); skip redundant integration checkpoints after single-task batches to save tokens.
- [ ] Strengthen the `plan`-tier review contract so the reviewer independently inspects the actual `git diff` and verification output against the acceptance criteria rather than relying on the worker's summary alone.

## 18. Context size budgets for project memory and task briefings

As projects accumulate features, ADRs, and history, `.tailor/project.md`, `.tailor/session/checkpoint.json`, and worker prompts can grow steadily and waste context tokens in every session. Define clear compactness budgets so Tailor stays fast and predictable on long-lived repositories. [Project state](core/state.md) · [Resume](core/resume.md) · [Tiers](core/tiers.md)

- [ ] Set documented size and structure budgets for `.tailor/project.md` (keeping current architecture, stack, and a compact summary index while detailed feature specifications stay in `.tailor/features/<slug>.md` loaded on demand) and `.tailor/session/checkpoint.json` (storing structured answers and task state rather than raw transcripts).
- [ ] Enforce focused worker briefings in `core/tiers.md` and `core/pipeline.md`: every `execute`-tier worker receives only its task's acceptance criteria, target files, exemplar, and required skills — never the full interview history or unrelated feature specs.
- [ ] Add a lightweight check or fixture test validating that state/checkpoint summaries remain compact and that trimming old history preserves every fact needed for resume and adoption.

## 19. Quick project status overview in `tailor`

Users returning to a project often want an immediate snapshot of where things stand before deciding whether to add a feature, fix debt, update dependencies, or resume a paused session — without learning a new command. [Entry point](commands/tailor/SKILL.md) · [Project state](core/state.md) · [Resume](core/resume.md)

- [ ] Enhance `commands/tailor/SKILL.md` so invoking `tailor` in an initialized repository opens with a concise, profile-adapted status overview (at most a few lines): current stack/platforms, delivered feature count, open pending items (inherited warnings or readability debt), active/paused session state, and the recommended next command.
- [ ] Keep uninitialized or empty directories equally direct (recommending `tailor-new-project` or `tailor-adopt-project` with zero extra noise) and verify that `tailor` remains read-only and skips the heavy-command model startup guard.
