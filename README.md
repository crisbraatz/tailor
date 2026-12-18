<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/tailor-logo-dark.svg">
  <img src="brand/tailor-logo-light.svg" alt="Tailor" width="360">
</picture>

### Turn an idea into real software — just by talking to the AI you already use.

A structured method and team of AI agents that interviews you, decides with you, and builds software made
to measure: **secure, maintainable, and ready to grow**. No technical background required.

[![License: MIT](https://img.shields.io/badge/license-MIT-d83c26.svg)](LICENSE)
[![CI](https://github.com/crisbraatz/tailor/actions/workflows/ci.yml/badge.svg)](https://github.com/crisbraatz/tailor/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/crisbraatz/tailor?color=d83c26)](https://github.com/crisbraatz/tailor/releases)
[![Platforms](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555.svg)](#get-started-in-two-minutes)
[![No telemetry](https://img.shields.io/badge/telemetry-none-2ea44f.svg)](#your-code-stays-yours)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-d83c26.svg)](CONTRIBUTING.md)

[Why Tailor](#why-tailor) ·
[What you get](#what-you-get) ·
[Get started](#get-started-in-two-minutes) ·
[Supported AI tools](#works-with-the-ai-you-already-have) ·
[Under the hood](#under-the-hood)

</div>

---

## Why Tailor

AI coding tools are powerful, but on their own they guess. They skip questions, pick outdated technologies,
write code nobody can maintain, and forget everything between sessions.

**Tailor gives them a method.** It plugs into the AI tool you already use and makes it work like a careful
software engineering team:

1. **It interviews you** — one clear question at a time, always with a recommendation, in your language.
2. **It decides with you** — every technology, architecture choice, and trade-off is explained and approved
   by you before anything is built.
3. **The team gets to work** — a senior model plans and reviews independently while faster models implement,
   test, and verify in parallel where safe.
4. **It checks everything** — build, tests, acceptance criteria, security, accessibility, and readability are
   verified before anything is saved.
5. **It remembers** — your project keeps compact, structured memory in the repository so the next change
   starts right where the last one ended.

## What you get

| Capability | What it means for your project |
|---|---|
| **Secure by default** | OWASP-aligned security reviews, dependency and secret scanners, and zero passwords or credentials ever typed or stored by the AI. |
| **Design made for you** | Bring your own brand assets or approve one of three logo directions before final brand files are generated. Screens follow references you pick, pass anti-generic visual checks, and can wait for your approval before saving. |
| **Code people can maintain** | One consistent style per project, enforced automatically with warnings as errors, guided by each technology owner's official guidance. |
| **Ready to grow** | Architecture sized for your expected users and volume — not over-engineered, not fragile. |
| **Stable technologies** | Long-term support (LTS) releases first, then current stable releases. No betas, release candidates, or previews in your product. |
| **A path to production** | Credential-free validation CI separated from deploy pipelines, plus step-by-step deploy and repository protection guides tailored to your host. |
| **Pause and resume anywhere** | Hit a usage limit or close your laptop? Continue in the same or another AI tool on the same computer, right where it stopped. |
| **Speaks your language** | Converses in the language you write in (auto-detected, never locked in) while keeping code, commits, and documentation in clean en-US. |

## Who it's for

- **People with an idea and no technical background** — founders, small businesses, and makers. Describe the
  business outcome; Tailor explains every option and consequence in plain words.
- **Software professionals** — get crisp technical trade-offs, exact versions, architecture decision records,
  and the automated quality gates you would set up yourself.

Tailor asks which profile fits you once on your first project, remembers it on this computer, and lets you
update it anytime with `tailor-preferences`.

## Get started in two minutes

**1. Install** — one command. Tailor requires **Git 2.x (2.28+)** and **Node.js 26.x** with npm and npx 11.x.
The installer asks before changing prerequisites. You can also [verify the installer before running it](docs/repository.md#verify-a-bootstrap-installer).

**macOS and Linux**

```sh
curl -fsSL https://raw.githubusercontent.com/crisbraatz/tailor/main/install.sh | sh
```

**Windows (PowerShell)**

```powershell
irm https://raw.githubusercontent.com/crisbraatz/tailor/main/install.ps1 | iex
```

**2. Open your AI tool** in an empty folder (for a new project) or an existing repository (to adopt one).

**3. Run `tailor`** (`/tailor` in Claude Code, `$tailor` in Codex, or ask your agent to "use the Tailor
skill"). It inspects the folder, summarizes the project status, and recommends the next step.

## Works with the AI you already have

### Verified by the maintainer

| AI tool | Status |
|---|---|
| Claude Code (CLI, desktop app, and IDE extensions) | Verified live |
| Codex (CLI, desktop app, and IDE extensions) | Verified live |
| Antigravity CLI | Verified live |
| GitHub Copilot CLI | Verified live |
| GitHub Copilot in VS Code | Verified live |
| OpenCode | Verified live |

### Experimental and standard-compatible tools

Tailor also ships experimental (`documentation-verified`, untested live) adapters for **Cursor** and
**Gemini CLI**, and always links its command skills into `~/.agents/skills/` alongside `AGENTS.md` in every
project — enabling **Windsurf**, **Cline**, **Roo Code**, **Kiro**, **JetBrains Junie**, and other
Agent Skills–compatible tools. See [adapters/COMPATIBILITY.md](adapters/COMPATIBILITY.md) for the full
compatibility matrix and [CONTRIBUTING.md](CONTRIBUTING.md) to help verify an adapter live.

The installer detects every supported tool on your computer and connects Tailor to all of them automatically.

## Free and open source

Tailor is free and [MIT licensed](LICENSE). You only pay for the AI tool you already use — and Tailor helps
control token spend by reserving top-tier models for planning and independent review while delegating bounded
implementation and checks to faster models.

## Your code stays yours

Tailor manages `.tailor/` automatically. Request changes through Tailor commands and keep
your own notes and source files outside that directory. Generated skills can be replaced.

- **No telemetry.** Tailor collects nothing and sends nothing anywhere.
- **Auditable CI releases.** Releases are published by GitHub Actions from verified commits on protected
  `main` after the full test suite passes, with `SHA256SUMS` checksums for `install.sh` and `install.ps1`.
- **You stay in control.** Nothing requiring administrator rights runs without your explicit approval, and
  Tailor never creates accounts, handles credentials, overwrites user-managed tool configs, or deploys on its
  own.

---

## Under the hood

Everything below is for developers and anyone who wants to inspect Tailor's architecture, commands, protocol,
and included skills.

### Commands in your AI tool

| Command | Scope | What it does |
|---|---|---|
| `tailor` | Read-only | Inspects the project, shows a concise status overview (stack, features, pending debt, active session), and recommends the next step. |
| `tailor-new-project` | Project | Starts a new project from an empty branch: interviews on business, brand, stack, architecture, delivery, and repository policy, then scaffolds with quality gates and CI. |
| `tailor-adopt-project` | Project | Brings an existing codebase under Tailor: maps stack, architecture, business summary, features, and brand, confirms findings one at a time, and initializes `.tailor/` without rewriting the app. |
| `tailor-add-feature` | Project | Interviews for solution, flow, screens, acceptance criteria, and threat modeling (when sensitive), then plans, implements, reviews, and saves autonomously. |
| `tailor-change-feature` | Project | Locates the affected feature (using the compact recent-first index), confirms changes, updates tests and verification evidence, and saves. |
| `tailor-remove-feature` | Project | Analyzes full impact across code, data, dependencies, and skills, asks for explicit approval (with backup/migration guide when data changes), then removes cleanly. |
| `tailor-resume-session` | Project | Resumes an interrupted interview, plan, or task from `.tailor/session/checkpoint.json` — even in a different AI tool on the same computer. |
| `tailor-update-stack` | Project | Audits the real stack in the repository against the LTS policy, explains upgrade impact, upgrades approved items one at a time, and runs the full regression suite. |
| `tailor-update-skills` | Project | Refreshes the project's Level 2 technology and style skills from their official sources without adding new skills or touching Level 1 global skills. |
| `tailor-preferences` | Machine & project | Views and updates machine preferences (`profile`, local skill catalog, optional MCP integrations) anywhere, plus project preferences (`saveMode`, `readmeAudience`) inside an initialized project. |

### Commands in the terminal

| Command | What it does |
|---|---|
| `tailor install` | Checks `git` and Node.js LTS, adds `tailor` to PATH, and links Tailor into every supported AI tool found on this computer (plus `~/.agents/skills/`). |
| `tailor uninstall` | Removes Tailor, its PATH entry, its links, and Tailor-managed MCP entries from this computer. User files and projects are never touched. |
| `tailor version` | Shows the installed version (`--short` prints the tag; `--report` prints local diagnostics to copy into an issue). |

### Automatic updates

Release installations automatically check for a newer stable version tag at most once every 24 hours on terminal or
AI command startup. Offline or failed checks leave the current installation untouched, and working copies
skip automatic checks.

Inside an AI tool, Tailor captures a consistent versioned snapshot for the running command so instructions
never shift mid-session; interrupted sessions can continue on the snapshot they started on. After an
interactive terminal update, Tailor asks you to open a new terminal.

### How the protocol works

The complete specification every command follows lives in [core/README.md](core/README.md):

- **Plan big, execute small (`plan` / `execute`)**: two model tiers at the highest usable effort each host
  supports, preferring official family aliases or dynamic catalog resolution and avoiding ultra-extreme
  burn-rate families (`astra`, `fable`, `carbon`). Heavy commands verify the active session model at startup
  (Claude Code auto-selects `opus` via skill frontmatter; lightweight `tailor` and `tailor-preferences` skip
  the guard). See [core/tiers.md](core/tiers.md) and [models.json](models.json).
- **Structured execution and independent review**: plans declare task dependencies and per-task execution
  modes (`agent`, `pair`, `human`). Independent tasks run in parallel batches with integration checkpoints
  only after multi-task batches. Every agreed acceptance criterion (`AC-1`, `AC-2`, …) must carry concrete
  test or explicit human evidence in the feature's `## Verification` ledger, and a `plan`-tier reviewer
  inspects the actual `git diff` and real gate outputs independently before saving. See
  [core/pipeline.md](core/pipeline.md).
- **Three skill levels with auditable provenance**:
  1. **Level 1 (global)** — curated Tailor-authored (`skills/own/`) and unmodified vendored
     (`skills/vendor/`) skills, loaded on demand by step so unrelated platforms cost zero tokens.
  2. **Level 2 (project tech & style)** — sourced strictly from each technology's official owner or generated
     directly from live official documentation for the exact latest LTS/STS release (never written from model
     memory), vetted for security, and pinned with `SOURCE.md` and `## References`. Vetted open-license
     technology skills can be reused across projects via an opt-in machine-local catalog in
     `~/.tailor/skill-catalog/` with atomic locked writes, SHA-256 verification, and 30-day freshness checks.
  3. **Level 3 (project business)** — domain goal, glossary, business rules, and entities generated from your
     interview and kept current in `.tailor/skills/business/`.
  See [core/skills.md](core/skills.md) and [core/skill-catalog.md](core/skill-catalog.md).
- **Protected gates, machine preferences, and low-friction reviews**: high-risk actions (brand approval,
  removals/destructive data changes, machine permissions, protected Git boundaries, and per-project Level 2
  skill consent) are never skipped. Machine preferences (`profile`, `skillCatalog`, optional MCP opt-in) are
  asked once and managed anytime via `tailor-preferences`. Multi-item approvals (2+ Level 2 skills,
  acceptance criteria, or threat-modeling items) offer a condensed list or one-by-one review on the spot.
  Failures stop after at most two attempts with a standardized 4-part recovery summary. See
  [core/interventions.md](core/interventions.md) and [core/safety.md](core/safety.md).
- **Token-efficient project memory and cross-tool resume**: `.tailor/` stores compact project memory
  (`project.md <= 16 KB` with a 1-line most-recent-first Feature index, Top 10 recent lookup, and rolling
  20-row History; `checkpoint.json <= 8 KB`; focused worker briefings `<= 4 KB`) and writes tool bridges
  (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`). Additive state updates backfill cleanly
  across releases. See [core/state.md](core/state.md), [core/resume.md](core/resume.md), and
  [core/migrations.md](core/migrations.md).
- **Quality gates and first-run CI parity**: formatter, clean locked install, build and analyzers with
  warnings as errors, tests (using empty-suite mode or a minimal startup smoke test before the first
  feature), readability review against the project's exemplar, security and accessibility reviews,
  OSV-Scanner and gitleaks, and credential-free CI workflows pinned by commit SHA or container digest
  separated from deploy jobs. See [core/ci.md](core/ci.md) and [core/readability.md](core/readability.md).
- **Brand, design, and audience-first READMEs**: lean two-phase brand approval (3 lightweight logo options,
  then final `brand/<project-slug>-*` assets — never HTML showcases) or normalized intake of existing brand
  files; anti-generic visual checks; audience-first project `README.md` with honest availability and
  standardized open-source badge order; optional community health files for open-source repos. See
  [core/design.md](core/design.md), [core/project-readme.md](core/project-readme.md), and
  [core/open-source.md](core/open-source.md).
- **Optional MCP integrations**: Tailor requires no MCP servers. Remote Git operations, registry checks and live
  documentation lookups need connectivity. Optional pinned MCP servers with telemetry disabled (starting with `chrome-devtools-mcp@1.17.0`
  with `--no-usage-statistics`) are strictly opt-in through the first-project prompt or `tailor-preferences`,
  written to each detected tool's native config format without ever overwriting user-managed entries. See
  [core/mcp.md](core/mcp.md) and [mcp.json](mcp.json).
- **Git-only saving and release discipline**: Conventional Commits with concise bodies for substantive
  changes, provider-neutral Git commands, detected default branch (never assuming `main`), direct saves by
  default with policy-guided `branch` mode, provider-mapped repository protection guides (`docs/repository.md`),
  Keep a Changelog `CHANGELOG.md`, and annotated SemVer release tags. See [core/git.md](core/git.md).

### Included Level 1 skills

#### Tailor-authored skills ([`skills/own/`](skills/own/), MIT)

| Skill | Focus |
|---|---|
| [`tailor-policies`](skills/own/tailor-policies/SKILL.md) | Non-negotiable conversation, quality, readability, observability, security, accessibility, and safety rules. |
| [`design-patterns`](skills/own/design-patterns/SKILL.md) | Creational, structural, behavioral patterns, code smells, and refactoring trade-offs. |
| [`owasp-secure-coding`](skills/own/owasp-secure-coding/SKILL.md) | OWASP ASVS 5.0, API Top 10, MASVS v2.1, personal data, threat modeling, and runtime boundaries. |
| [`platform-accessibility`](skills/own/platform-accessibility/SKILL.md) | Mobile and desktop accessibility aligned with W3C WCAG2ICT (WCAG 2.2). |
| [`cli-and-scripts`](skills/own/cli-and-scripts/SKILL.md) | Human- and script-friendly CLI design, exit codes, stdout/stderr, and safety (`clig.dev`). |
| [`data-modeling-and-migrations`](skills/own/data-modeling-and-migrations/SKILL.md) | Schema design, indexing, transactions, and zero-downtime Expand-and-Contract migrations. |
| [`resilience-and-integrations`](skills/own/resilience-and-integrations/SKILL.md) | Timeouts, bounded retries with jitter, idempotency, circuit breakers, queues, and webhooks. |
| [`testing-strategy`](skills/own/testing-strategy/SKILL.md) | Practical test pyramid across unit, integration, contract, and focused E2E tests. |
| [`modern-web-guidance`](skills/own/modern-web-guidance/SKILL.md) | Offline Baseline HTML, CSS, forms, dialogs, and browser API entry point backed by pinned Chrome guides. |

#### Vendored third-party skills ([`skills/vendor/`](skills/vendor/), unmodified & pinned in [`vendor.lock`](vendor.lock))

| Source | Included skills | License |
|---|---|---|
| [Addy Osmani — agent-skills](https://github.com/addyosmani/agent-skills) | 19 curated engineering workflow skills (including `interview-me`, `idea-refine`, `spec-driven-development`, `planning-and-task-breakdown`, `incremental-implementation`, `code-review-and-quality`, `debugging-and-error-recovery`, `git-workflow-and-versioning`, `ci-cd-and-automation`, `shipping-and-launch`, and optional `browser-testing-with-devtools`). | MIT |
| [Addy Osmani — web-quality-skills](https://github.com/addyosmani/web-quality-skills) | `accessibility` (WCAG 2.2) and `core-web-vitals`. | MIT |
| [Trail of Bits — skills](https://github.com/trailofbits/skills) | `sharp-edges`, `differential-review`, `supply-chain-risk-auditor`, `open-sourcing`, `audit-context-building`, `vulnerability-triage-brocards`, and `insecure-defaults`. | CC-BY-SA-4.0 |
| [Anthropic — skills](https://github.com/anthropics/skills) | `frontend-design`. | Apache-2.0 |
| [Vercel — agent-skills](https://github.com/vercel-labs/agent-skills) | `web-design-guidelines`. | MIT |
| [Emil Kowalski — skills](https://github.com/emilkowalski/skills) | 14 technology-agnostic interaction, motion, gesture, mobile web, and UI review skills. | MIT |
| [Google Chrome — modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | Pinned offline HTML, CSS, forms, dialogs, popovers, and web API guides. | Apache-2.0 |

Each vendored group includes its original `LICENSE` and `SOURCE.md` under `skills/vendor/`.

### Installation details

- **Requirements**: **Git 2.x (2.28+)** and **Node.js 26.x** with npm and npx 11.x. The installer checks both and asks for
  your explicit permission before running your system's package manager to install or update them.
- **Corporate proxies**: set `HTTPS_PROXY` (and `NO_PROXY` if needed) before running the installer.
- **Files on disk**: Tailor installs into `~/.tailor` (`%USERPROFILE%\.tailor` on Windows), links its command
  skills into each detected AI tool plus `~/.agents/skills/`, and never modifies user-owned folders or
  configs. See [SECURITY.md](SECURITY.md) for the full security and network boundary statement.

### Contributing, support, and changelog

- Release history and upgrade notes: [CHANGELOG.md](CHANGELOG.md)
- Contributing, local checks, and adapter verification: [CONTRIBUTING.md](CONTRIBUTING.md)
- Community standards: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Getting help: [SUPPORT.md](SUPPORT.md)
- Reporting security vulnerabilities: [SECURITY.md](SECURITY.md)

### License

[MIT](LICENSE), except the vendored third-party skills under `skills/vendor/`, which keep their own
licenses.

<div align="center">
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/tailor-icon-dark.svg">
  <img src="brand/tailor-icon-light.svg" alt="Tailor" width="48">
</picture>
<br>
<sub>Made to measure by a team of agents.</sub>
</div>
