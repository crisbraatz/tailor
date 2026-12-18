# Changelog

All notable changes follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org).

## Unreleased

## 2.2.0 — 2026-12-18

### Upgrade notes

- Install 2.2.0 directly with the current installer. Clients using 2.1.0 do not
  discover releases on the new channel automatically. Finish active sessions first.
- Use Node.js 26.x with npm and npx 11.x and Git 2.x from 2.28. CI pins a tested patch.

### Changed

- Validate annotated release candidates before promoting the exact approved commit.
  Installers and updaters select stable version tags and verify tag identity.
- Use 2.1.0 as the baseline. Remove the old shell catalog wrapper and legacy tier,
  branding and project preference migration instructions.

### Fixed

- Recover abandoned catalog locks and interrupted swaps. Limit skill replacement to
  managed destinations and reject unsafe reusable content.
- Preserve customized MCP settings during synchronization, disable and uninstall.

## 2.1.0 — 2026-12-18

### Upgrade notes

- Installers and automatic updates now require a matching publication marker. Older clients still select version tags.
- Use Git 2.56.1+ and Node.js 26 LTS (26.15.1 or newer within 26.x) with npm and npx 11.21.3+.
  Activate these versions on PATH before starting a session. Existing catalog entries remain compatible.

### Added

- Read-only Git preflight, staged path checks and product-specific stable version comparisons.
- Optional integration branches and reusable community file templates.

### Changed

- Run the shared skill catalog in Node.js from the selected session snapshot.
- Update Chrome DevTools MCP to 1.17.0 and refresh the break-ui Unicode example.
- Check required CI results, audit locked dependencies and scan the checkout for secrets.

- Document repository policy for local and hosted projects, avoid empty saves and define a shared verification result.
- Use Node.js for CLI release checks, scaffold validation and MCP JSON edits. The YAML parser is a test-only dependency.
- Remove the standalone roadmap.

### Fixed

- Allow explicit recovery from unpublished CLI tags and restore release comparisons and verification details.

## 2.0.0 — 2026-12-14

Major release introducing a unified preferences command, two-tier model discipline with startup guard,
a refreshed Level 1 skill catalog with local Level 2 reuse, expanded AI tool compatibility (including
maintainer-verified OpenCode and universal `~/.agents/skills/`), optional opt-in MCP integrations,
verification-ledger and parallel-batch execution, context budgets, and CI-verified releases with
`SHA256SUMS`.

### Added

- Unified `tailor-preferences` AI command (`commands/tailor-preferences/SKILL.md`) to view and update
  machine-level preferences (`profile`, `skillCatalog`, and optional MCP integrations) anywhere — and,
  inside an initialized project, project-level preferences (`saveMode` with full repository-policy guidance
  and `readmeAudience` with optional `README.md` refresh) — skipping the heavy-command model startup guard
  and Claude Code `model: opus` injection.
- Upfront Node.js LTS (`22+`) runtime check alongside `git` in `install.sh`, `install.ps1`, `bin/tailor`,
  and `bin/tailor.ps1` (asking explicit user approval before installing or updating via package manager,
  with `node` version included in `tailor version --report`).
- Human-intervention contract and standardized 4-part recovery format (`core/interventions.md`,
  `scripts/check-interventions.sh`, `tests/interventions.bats`) distinguishing protected explicit gates
  (brand approval, removals/destructive data changes, machine permissions, protected Git boundaries, and
  explicit Level 2 skill consent) from contextual decisions and non-blocking notices.
- Machine-level preferences (`$TAILOR_HOME/preferences.json`) storing `profile` (`layperson` /
  `professional`) and local skill-catalog opt-in (`skillCatalog: true|false`), asked once on the first
  project (or first project after upgrading) instead of repeated on every repository.
- On-the-spot condensed vs. one-by-one review option whenever presenting 2+ Level 2 skills (with upfront
  local-catalog reuse notice), 2+ acceptance criteria, or 2+ threat-modeling items (single items always
  show full details directly; review-style choice is never saved across projects).
- Fact reuse without re-asking unambiguous stated answers in `core/interview.md`, simplified default
  `local + production` environments for simple/solo projects, index-only feature reads in
  `tailor-add-feature`, and most-recent-first **Top 10** feature lookup (with exact-match shortcut on
  `tailor-change-feature`) in `project.md` → `## Features`.
- Context size budgets (`core/state.md`, `core/resume.md`, `core/tiers.md`, `templates/project/project.md`,
  all four `tailor-worker` templates, `scripts/check-context-budget.sh`, `tests/context-budget.bats`)
  capping `.tailor/project.md` (`<= 16 KB`, rolling last-20 History rows, compact 1-line Feature index),
  `.tailor/session/checkpoint.json` (`<= 8 KB`, structured state only), and focused `execute`-tier worker
  briefings (`<= 4 KB` target).
- Quick, profile-adapted project status overview inside the read-only `tailor` entry command
  (`commands/tailor/SKILL.md`) showing stack/platforms, delivered feature count, open pending debt,
  active/paused session state, and the recommended next command while skipping the heavy-command model
  startup guard.
- Acceptance criteria verification ledger (`templates/project/feature.md`, `core/pipeline.md`,
  `scripts/check-pipeline.sh`, `tests/pipeline.bats`) requiring concrete automated-test or explicit human
  evidence and `passed` verdicts for every agreed `AC-N` criterion before Save.
- Per-task execution modes (`agent`, `pair`, `human`) in `.tailor/session/plan.md` and `activeTask`
  tracking in `.tailor/session/checkpoint.json` (`core/pipeline.md`, `core/resume.md`) with plain-language
  upfront disclosure whenever user collaboration is planned.
- Dependency-ordered parallel execution batches with parallel-only integration checkpoints (skipping
  redundant checkpoints on single-task batches) and independent `plan`-tier `git diff` review across
  `core/pipeline.md`, `core/tiers.md`, and all `tailor-planner` agent templates.
- Optional, opt-in MCP server integration model (`mcp.json`, `core/mcp.md`, internal `tailor __mcp`
  plumbing managed through `tailor-preferences` and a one-time opt-in during the first project) starting
  with pinned `chrome-devtools-mcp@1.16.0` (`--no-usage-statistics`, zero telemetry), native per-adapter
  config writing (`claude-code`, `codex`, `antigravity`, `copilot-cli`, `copilot-vscode`, `opencode`,
  `cursor`, `gemini-cli`) that never overwrites user-managed entries, and clean managed-only removal on
  disable and `tailor uninstall`.
- Maintainer-verified **OpenCode** adapter (`adapters/opencode/`, `templates/agents/opencode/`, verified
  live on OpenCode `v2.4.6`) with global skill linking and two-tier custom subagent templates.
- Always-linked universal Agent Skills directory (`~/.agents/skills/`) in `bin/tailor` and `bin/tailor.ps1`
  so Codex and any standard-compatible tool (`Windsurf`, `Cline`, `Roo Code`, `Kiro`, `JetBrains Junie`)
  discover Tailor automatically alongside `AGENTS.md`, plus experimental `documentation-verified`
  adapters for **Cursor** (`adapters/cursor/`, `templates/agents/cursor/`) and **Gemini CLI**
  (`adapters/gemini-cli/`).
- Explicit `"verification"` metadata (`maintainer-verified` vs. `documentation-verified`) enforced in
  `scripts/validate.sh`, a full compatibility audit in `adapters/COMPATIBILITY.md`, and a contributor
  live-verification checklist in `CONTRIBUTING.md`.
- Machine-local reusable catalog for vetted, open-license level 2 technology skills
  (`$TAILOR_HOME/skill-catalog/`, `core/skill-catalog.md`, `scripts/skill-catalog.sh`,
  `tests/skill-catalog.bats`) surviving Tailor automatic updates, with atomic locked writes, SHA-256
  integrity verification, 30-day freshness window with offline disclosure, multi-version retention across
  projects, and strict exclusions for style, business, secrets, and restricted-license skills.
- Four technology-agnostic Level 1 skills in `skills/own/`: `cli-and-scripts` (`clig.dev`),
  `data-modeling-and-migrations` (Evolutionary Database Design / Expand-Contract),
  `resilience-and-integrations` (timeouts, retries with jitter, idempotency, circuit breakers, webhooks),
  and `testing-strategy` (Practical Test Pyramid without heavyweight TDD ceremony).
- Offline local entry point (`skills/own/modern-web-guidance/`) around a pinned, unmodified Apache-2.0
  selection of Google Chrome's Modern Web Guidance (`skills/vendor/chrome-modern-web-guidance/`), with
  attribution and dated Baseline snapshot (zero `npx` or network lookups).
- Trail of Bits `vulnerability-triage-brocards` (`skills/vendor/trailofbits/vulnerability-triage-brocards/`)
  for defensive triage of incoming CVEs, advisories, and scanner findings.
- Separate `skills/own/owasp-secure-coding/references/runtime-boundaries.md` covering untrusted LLM/AI
  output, SSRF/DNS rebinding, and destructive operations on derived paths, keeping `core.md` cleanly
  aligned with upstream OWASP updates.
- Global backing-reference provenance rule in `core/skills.md` and `scripts/validate.sh`: every Level 1
  `skills/own/` skill and every doc-generated Level 2 skill must cite backing URLs, edition/version, and
  verification/access date (`YYYY-MM-DD`).
- Automated offline skill-routing verification (`scripts/check-skill-routing.sh`, `tests/skills-routing.bats`).
- Session model startup guard (`core/tiers.md`, `adapters/*/adapter.json`) detecting when a heavy Tailor
  command starts below the adapter's `plan` tier or on an ultra-extreme burn-rate family (`astra`,
  `fable`, `carbon`), with automatic `model: opus` frontmatter injection on heavy Claude Code command
  skills and plain-language switch guidance on hosts without programmatic session switching.
- Commit, tag, and release conventions in `core/git.md` (Conventional Commits with concise bodies for
  substantive changes, subject-only allowed for trivial changes, `BREAKING CHANGE:` and attribution
  trailer placement, Keep a Changelog `CHANGELOG.md` and evergreen `README.md` separation, annotated
  SemVer tags with optional signing and multi-deliverable prefixes, commit-range release notes, and
  automated validation in `scripts/check-git-conventions.sh` and `tests/git-conventions.bats`).
- Automated GitHub Actions release workflow (`.github/workflows/release.yml`) that runs the full CI
  suite on `v*` tags, verifies `main` ancestry, generates `SHA256SUMS` for `install.sh` and
  `install.ps1`, and publishes the GitHub Release automatically.

- Lean two-phase brand creation and existing-brand intake (`core/design.md`, `core/resume.md`):
  immediate checkpointed approval of 3 lightweight logo options (never generating HTML brand
  showcases), followed by final project-prefixed `brand/<project-slug>-logo[-light|-dark].<ext>`,
  `brand/<project-slug>-icon[-light|-dark].<ext>`, and `brand/<project-slug>.png` Open Graph assets
  tracked in `.tailor/state.json` → `brand`, automatic cleanup/normalization of user-copied brand
  files, brownfield preservation with feature-scoped migration, automatic renaming of legacy Tailor
  `brand/logo.*`/`brand/icon.*` files with reference updates, and verification fixtures
  (`scripts/check-brand.sh`, `tests/brand.bats`).
- Audience-first README protocol (`core/project-readme.md`) with additive `readmeAudience` tracking in
  `.tailor/state.json`, honest scaffold availability separated from planned work, automatic README
  refreshes on the first feature and user-visible changes (never claiming unpublished releases),
  preservation of existing wording on adoption, consistent open-source badge ordering (License → CI →
  Release/Version → Ecosystem), and representative validation fixtures (`scripts/check-readme.sh`,
  `tests/readme.bats`).
- First-run CI and scaffold parity protocol (`core/ci.md`) covering clean locked installs,
  empty-suite mode or minimal startup/health-check smoke tests, independent CI version pinning
  (commit SHAs with version comments for GitHub Actions, immutable digests for containers),
  credential-free validation separated from deploy jobs, observable first-run diagnosis, and
  representative scaffold verification fixtures (`scripts/check-ci-scaffold.sh`,
  `tests/scaffold-pipeline.bats`).
- Repository protection guide template (`templates/project/repository-guide.md`) and provider-mapped
  protection recommendations (GitHub, GitLab, and other/self-hosted hosts), including a verification
  checklist and first-run required-checks guidance.
- Additive `.tailor/` state evolution rules so projects created with earlier Tailor versions backfill
  verifiable repository facts and explicit undecided defaults without inventing answers, asking only
  when a command depends on the undecided setting.

### Changed

- Strengthened `core/skills.md` and `core/skill-catalog.md` so doc-generated Level 2 skills must always
  fetch and read live official documentation for the exact latest LTS/STS release (never relying on model
  training memory) and record URLs, doc version, and access date.
- Refreshed curated global skills in `vendor.lock` (`addyosmani-agent-skills` at `57d90c8b` with an
  explicit 19-skill list retaining `browser-testing-with-devtools` for upcoming optional MCP support,
  `trailofbits` at `c8b88217`, `emilkowalski-skills` at `8660acef`), updated `owasp-secure-coding/core.md`
  for OWASP ASVS 5.0.0 and `platform-accessibility` for W3C WCAG2ICT (WCAG 2.2), and tightened
  `core/skills.md` routing to one primary skill per topic.
- Simplified Tailor from three tiers (`high`/`medium`/`low`) to **two model tiers** (`plan` and
  `execute`) across `models.json` (schema v2), all five adapters, agent templates, installers, and
  protocol docs, retiring Tailor-owned `tailor-scout` definitions while preserving user-customized agent
  files and mapping legacy `high` → `plan` and `medium`/`low` → `execute` on session resume.
- Tailor separates product delivery (who uses the product and how they get it), code hosting,
  repository visibility, collaboration, and open-source licensing during new-project and adoption
  interviews, adapts explanations for laypersons, detects non-`main` default branches, records
  repository policy in `.tailor/state.json`, and keeps direct saves on the default branch as the
  default while recommending branch save mode to confirm with the user when policy calls for it.
- Tailor checks for stable releases automatically on terminal and agent command startup. Agent
  commands use one version of Tailor’s instructions throughout the command and can continue in the
  same conversation. Release installations no longer expose manual self-update commands.

### Removed

- Retired the standalone `tailor-save-mode` command (folded into `tailor-preferences`, with old
  Tailor-owned links pruned automatically on update/relink).
- Seven overlapping, stack-prescriptive, or token-heavy vendored skills from `addyosmani-agent-skills`
  (`test-driven-development`, `accessibility-engineering`, `frontend-ui-engineering`,
  `security-and-hardening`, `using-agent-skills`, `context-engineering`, and `doubt-driven-development`).
- Manual SSH tag signing (`trust/allowed_signers` and tag signature verification in `bin/tailor`,
  `bin/tailor.ps1`, `install.sh`, and `install.ps1`). Releases are now verified through protected
  repository rules, CI-gated GitHub Releases, HTTPS transport, and installer `SHA256SUMS`.

### Upgrade notes

- **Upgrading from Tailor `1.x`:** rerun the official `install.sh` (macOS/Linux) or `install.ps1`
  (Windows) command once. Manual SSH tag signing was removed in favor of CI-verified GitHub Releases with
  `SHA256SUMS`, so `1.x` automatic updaters cannot self-upgrade across this boundary.
- **Node.js LTS (`22+`) prerequisite:** installers and `tailor install` now check both `git` and
  Node.js LTS (`22+`) upfront (asking your permission before installing or updating either).
- **Command changes:** `tailor-save-mode` was retired and replaced by `tailor-preferences` (old
  Tailor-owned links are pruned automatically on update/relink), and manual CLI `update`/`auto-update`
  commands were removed in favor of automatic daily release checks.
- **Existing projects (`.tailor/`):** `.tailor/` stays on `schemaVersion: 1` and remains fully backward
  compatible. Newer optional fields (`repository`, `readmeAudience`, `brand`) backfill automatically on
  the next mutating command without breaking existing projects.

## 1.1.0 — 2026-12-05

### Added

- Opt-in automatic updates check daily at the start of a Tailor session and install signed releases,
  including their global skills.
- New and adopted open-source projects can opt into a checklist of missing community files.
- Tailor includes support and conduct guides and templates for bugs, feature requests, and pull requests.

## 1.0.0 — 2026-11-29

First stable release.

### Added

- **Command-line tool** for Linux and macOS (POSIX sh) and Windows (PowerShell 5.1+): installation, maintenance, removal and version reporting (`--short`, `--report`).
- **One-line installers** (`install.sh`, `install.ps1`) that check git, ask before installing or updating
  it, and only install release tags signed by a trusted key.
- **AI tool adapters** for Claude Code, Codex, Antigravity CLI, GitHub Copilot CLI and GitHub Copilot in
  VS Code. Tools are detected on installation and when links are refreshed; links of tools that disappeared are removed,
  and folders Tailor did not create are never replaced.
- **AI commands**: `tailor`, `tailor-new-project`, `tailor-adopt-project`, `tailor-add-feature`,
  `tailor-change-feature`, `tailor-remove-feature`, `tailor-resume-session`, `tailor-update-stack`,
  `tailor-update-skills` and `tailor-save-mode`.
- **Core protocol**: one-question-at-a-time interview with recommendations and mandatory questions,
  six-step pipeline with quality gates, two-attempt limit, checkpoints and cross-tool resume, project
  memory in `.tailor/`, git-only saving with Conventional Commits.
- **Brand and design**: new projects settle their brand before technologies (existing name, logo and
  icon, or created by Tailor and approved right away or at the end of the interview). Projects with screens
  get references by link or attachment, a design plan checked against generic AI defaults, a visual review
  with screenshots at every breakpoint, and optional approval of the screens before saving; every add,
  change or removal that touches screens asks which screens change. The look lives in `.tailor/design.md`.
- **Tiered delegation** with per-tool models in `models.json`: Claude Code aliases, Codex model ids and
  Antigravity model tiers; Copilot custom agents inherit the session model.
- **Global skills**: policies, design patterns, OWASP secure coding and platform accessibility, plus
  vendored skills pinned to exact commits from Addy Osmani, Trail of Bits, Anthropic (`frontend-design`),
  Vercel (`web-design-guidelines`) and Emil Kowalski (14 technology-agnostic design and motion skills).
- **Safety rules**: one shell command per call, LTS-first version policy (system-provided runtimes
  included), skill vetting and per-skill approval, no credentials, no deploys, and a documented path for
  saves blocked by an AI tool's sandbox.
- Command skills grant read access to `~/.tailor` through `allowed-tools`, so Claude Code reads the
  protocol without asking.
