# Skills

Before running a skill helper, check its own prerequisites. For example, the vendored
`supply-chain-risk-auditor` scripts require uv and Python 3.11+. Never install additional
runtimes silently. Use an equivalent supported check where possible and disclose skipped
coverage. Ask before installing missing tools or accessing accounts. Keep third-party files intact.

## Three levels

| Level | Scope | Where | Who changes it |
|---|---|---|---|
| 1 — global | every project | `~/.tailor/app/skills/` | only Tailor releases |
| 2 — project technology and style | one project | `.tailor/skills/tech/`, `.tailor/skills/style/` | new-project, adopt-project, add/change/remove-feature, update-skills, update-stack |
| 3 — project business | one project | `.tailor/skills/business/` | new-project, adopt-project, add/change/remove-feature |

Global skills are never linked into the AI tools directly: commands load them by path at the step that
needs them (routing below). This keeps skills with similar descriptions from competing and guarantees
that platform-specific guidance costs zero tokens on unrelated projects.

## Backing references and provenance (global rule)

Every skill built from documentation or engineering references must stay auditable and refreshable:

- **Level 1 `skills/own/` skills**: every `skills/own/<name>/SKILL.md` must end with a `## References`
  section citing each backing source (URL or Tailor protocol path), its edition or version (or
  `living documentation` / `living standard`), and its verification date (`Verified: YYYY-MM-DD`).
- **Level 1 `skills/vendor/` skills**: copied unmodified from `vendor.lock` via `scripts/vendor.sh`,
  carrying `LICENSE` and `SOURCE.md` with origin URL, pinned commit SHA, license, retrieval date, and
  `Modified: no`.
- **Level 2 generated skills**: whenever a project skill is generated from official documentation (no
  official skill exists), record the exact documentation URL(s), documentation version/edition, and
  access date (`YYYY-MM-DD`) in **both** `SOURCE.md` **and** a `## References` section inside `SKILL.md`.

## Level 1 catalog

### Tailor-authored skills (`skills/own/`, MIT)

| Skill | Path under `~/.tailor/app/skills/` |
|---|---|
| Policies | `own/tailor-policies/` |
| Design patterns and refactoring | `own/design-patterns/` |
| Secure coding (OWASP ASVS 5.0, API Top 10, MASVS v2.1, runtime boundaries, threat modeling, personal data) | `own/owasp-secure-coding/` |
| Mobile and desktop accessibility (WCAG2ICT 2.2) | `own/platform-accessibility/` |
| Command-line interfaces and scripts (`clig.dev`) | `own/cli-and-scripts/` |
| Data modeling and zero-downtime migrations | `own/data-modeling-and-migrations/` |
| Resilient external integrations, retries, idempotency and webhooks | `own/resilience-and-integrations/` |
| Pragmatic testing strategy (unit, integration, contract, E2E) | `own/testing-strategy/` |
| Modern web platform offline entry point (Baseline HTML, CSS, forms, browser APIs, dialogs) | `own/modern-web-guidance/` |

### Vendored third-party skills (`skills/vendor/`, unmodified, pinned in `vendor.lock`)

| Group | Path under `~/.tailor/app/skills/` | License |
|---|---|---|
| 19 engineering skills (Addy Osmani; includes optional `browser-testing-with-devtools` for MCP-enabled hosts) | `vendor/addyosmani-agent-skills/<name>/` | MIT |
| Web accessibility (WCAG 2.2) and Core Web Vitals (Addy Osmani) | `vendor/addyosmani-web-quality/accessibility/`, `.../core-web-vitals/` | MIT |
| Security audit & vulnerability triage (Trail of Bits: `sharp-edges`, `differential-review`, `supply-chain-risk-auditor`, `open-sourcing`, `audit-context-building`, `vulnerability-triage-brocards`, `insecure-defaults`) | `vendor/trailofbits/<name>/` | CC-BY-SA-4.0 |
| Visual design direction (Anthropic) | `vendor/anthropics-skills/frontend-design/` | Apache-2.0 |
| Web interface & polish guidelines (Vercel) | `vendor/vercel-web-design/web-design-guidelines/` | MIT |
| Interaction, motion, gestures, mobile web, worst-case UI data, prototypes and design rules (Emil Kowalski, 14 skills; routing in [design.md](design.md)) | `vendor/emilkowalski-skills/<name>/` | MIT |
| Pinned offline guides from Google Chrome Modern Web Guidance (loaded through `own/modern-web-guidance/`; never via `npx`) | `vendor/chrome-modern-web-guidance/guides/` | Apache-2.0 |

## Routing: which skills each step loads

Each topic has **one primary skill** so instructions do not compete. All default paths work fully
offline without MCP servers, `npx`, or live fetches. `browser-testing-with-devtools` is loaded **only**
when the optional `chrome-devtools` MCP integration is active in the session ([mcp.md](mcp.md));
otherwise browser checks use the project's local test tool.

| Step | Always | When it applies |
|---|---|---|
| Interview | `tailor-policies`, `interview-me`, `idea-refine`; screens: `animation-vocabulary` | `spec-driven-development` (features); threat modeling in `owasp-secure-coding` (sensitive data, money, authentication) |
| Plan | `planning-and-task-breakdown`, `design-patterns`, `api-and-interface-design` | `constraint-driven-development`, `documentation-and-adrs` (ADR needed); persistence or schema changes: `data-modeling-and-migrations`; external calls, queues or webhooks: `resilience-and-integrations`; CLIs or scripts: `cli-and-scripts`; screens: `frontend-design` ([design.md](design.md)) |
| Execution | project style and tech skills, exemplar, `incremental-implementation`, `testing-strategy`, `source-driven-development` | web: `modern-web-guidance` (native HTML/CSS/forms/browser APIs), `accessibility` (web-quality WCAG 2.2), `core-web-vitals`, `web-design-guidelines`; mobile/desktop: `platform-accessibility`; screens: `frontend-design`, `emil-design-eng`, `break-ui` (user data), motion skills ([design.md](design.md)); services/backend: `observability-and-instrumentation`, `data-modeling-and-migrations`, `resilience-and-integrations`; CLIs/scripts: `cli-and-scripts`; `supply-chain-risk-auditor` before adding a dependency; optional MCP-configured browser debugging: `browser-testing-with-devtools` |
| Review | `code-review-and-quality`, `code-simplification`, `differential-review`, `insecure-defaults`, `sharp-edges`, `owasp-secure-coding` (including `runtime-boundaries.md` for AI output, outbound URLs or derived-path mutations), `testing-strategy` | web: `accessibility` (web-quality), `web-design-guidelines`, `modern-web-guidance`; mobile/desktop: `platform-accessibility`; screens: visual review with `frontend-design`, `review-animations` (motion changed), `break-ui`, `find-animation-opportunities`, `remove-animations`; screen approval: `prototype` (comparing directions), `learn-taste`; `performance-optimization` when volume is high; incoming CVE, advisory or scanner finding: `vulnerability-triage-brocards`; persistence/migrations: `data-modeling-and-migrations`; external integrations: `resilience-and-integrations`; CLIs/scripts: `cli-and-scripts` |
| Save | `git-workflow-and-versioning` | `open-sourcing` before a repository becomes public |
| Adopt | `audit-context-building` | — |
| Failures | `debugging-and-error-recovery` | security or dependency advisory triage: `vulnerability-triage-brocards` |
| Delivery | `ci-cd-and-automation`, `shipping-and-launch` | `deprecation-and-migration` (removals, upgrades) |

## Level 2: finding technology and style skills

1. **Check the local catalog first (technology skills only, when opted in)**: check
   `$TAILOR_HOME/preferences.json` → `skillCatalog` ([interventions.md](interventions.md)). If unset,
   ask once on this machine whether to enable saving and reusing vetted open-license technology skills
   across projects. When `skillCatalog` is `true`, resolve `<owner>/<technology>/<version-line>` in
   `$TAILOR_HOME/skill-catalog/` ([skill-catalog.md](skill-catalog.md)) before reading documentation or
   generating from scratch; for stale entries (`> 30 days`), check the pinned official source with
   minimal traffic (or continue safely offline with freshness uncertainty disclosed). When `skillCatalog`
   is `false`, skip reading and writing the catalog. Never store style skills, business skills,
   restricted licenses, or secrets in the catalog.
2. **Official source only**: the current owner of the technology (company or person). Example: .NET →
   Microsoft, Angular → Google, Android → Google, Spring → Broadcom/the Spring team.
3. **No official skill (never write from model memory)**: never rely on training-data memory or guess
   APIs when generating a level 2 skill. Always fetch and read the live official documentation for the
   project's exact latest LTS (or latest STS when no LTS exists) release, write the skill directly from
   that documentation with links, and record the exact documentation URL(s), version/edition, and access
   date (`YYYY-MM-DD`) in **both** `SOURCE.md` (`generatedFrom`, version, date) **and** a `## References`
   section inside `SKILL.md`. If offline and no verified local catalog entry exists, disclose that live
   official documentation could not be fetched rather than inventing unverified APIs.
4. **Versions**: latest LTS → otherwise latest STS → never beta, RC or preview. Applies to every
   technology, framework, library and package.
5. **Vetting before offering** (OWASP Agentic Skills Top 10): read the whole skill folder, including hidden
   files, scripts and binaries. Reject skills that run network calls, touch credentials, or contain
   instructions unrelated to their stated purpose. Pin the exact commit or version. After vetting an
   open-licensed technology skill, store it atomically in `$TAILOR_HOME/skill-catalog/` only when
   `$TAILOR_HOME/preferences.json` → `skillCatalog` is `true`.
6. **Present skills for explicit approval** ([interventions.md](interventions.md)):
   - **Single skill (`1`)**: show full details (source, what it is for in plain words, why the project
     needs it, plus a clear notice when it is already verified in the local catalog) and wait for
     approval.
   - **Multiple skills (`2+`)**: announce upfront when any proposed skills are already verified in the
     local catalog, then ask once whether the user wants a **condensed list (all at once)** (one concise
     line per skill with source, purpose, and catalog/new status, approving all or excluding items) or
     **one by one with full details**. Never persist this presentation preference across projects.
   - A skill without an explicit yes in this conversation is never stored in the project, generated and
     cached skills included.
7. **License**: open licenses are copied into `.tailor/skills/tech|style/<name>/` with their license file.
   Skills without an open license (for example skills bundled with Xcode) are **never committed** and
   **never placed in the local catalog**: store only a reference in `.tailor/skills/references.json`
   (name, tool, tool version, export command) and export them on each machine into `.tailor/skills/local/`.

Every level 2 skill folder carries `SOURCE.md`: origin URL, owner, license, pinned commit or documentation
version, access/retrieval date (`YYYY-MM-DD`), and `generated: true|false`. When `generated: true`,
`SKILL.md` must also include a `## References` section repeating each source URL, documentation version,
and access date.

## Style skills: mandatory format

`.tailor/skills/style/<technology>/` contains `SKILL.md`, `formatter` configuration, `analyzers`
configuration with every style rule as an error, `idioms.md` and `references.md`. See
[readability.md](readability.md) for the source hierarchy and contents.

## Platform matrix

| Platform | Global (level 1) | Project (level 2, official) |
|---|---|---|
| Web | `modern-web-guidance` (Baseline HTML/CSS/forms/APIs), `addyosmani-web-quality/accessibility` (WCAG 2.2) and `core-web-vitals`; axe-core in tests; `frontend-design`, `web-design-guidelines`, `emil-design-eng`, `break-ui`, `mobile-native`, `animation-performance`; `owasp-secure-coding`, `testing-strategy` | framework skills |
| API / Backend | `owasp-secure-coding` (ASVS 5.0 + API Top 10 + `runtime-boundaries.md`), `api-and-interface-design`, `data-modeling-and-migrations`, `resilience-and-integrations`, `observability-and-instrumentation`, `testing-strategy`, `trailofbits` (`vulnerability-triage-brocards`, `supply-chain-risk-auditor`, `insecure-defaults`, `sharp-edges`) | framework and database skills |
| Mobile | `owasp-secure-coding` → mobile section (MASVS v2.1); `platform-accessibility` → mobile (WCAG2ICT 2.2); `frontend-design`, `emil-design-eng`, `break-ui`, `gestures`, `apple-design`, `resilience-and-integrations`, `testing-strategy` | Apple: Xcode skills (exported locally); Android: `android/skills` |
| Desktop | `platform-accessibility` → desktop (WCAG2ICT 2.2); `frontend-design`, `emil-design-eng`, `break-ui`, `resilience-and-integrations`, `testing-strategy`, `owasp-secure-coding` | Electron: generated from its official security checklist; native: generated from official docs |
| CLI / Scripts | `cli-and-scripts` (`clig.dev`), `owasp-secure-coding` (core + `runtime-boundaries.md`), `testing-strategy`, Trail of Bits (`insecure-defaults`, `sharp-edges`, `supply-chain-risk-auditor`, `vulnerability-triage-brocards`) | language skills |

## Level 3: business skills

Created at the end of the `tailor-new-project` interview from the business summary: goal, glossary,
business rules and main entities. `tailor-add-feature`, `tailor-change-feature` and
`tailor-remove-feature` add, enrich or remove them. Written in en-US, in the project's domain words.

## Mandatory tools in every scaffold

- OSV-Scanner (dependencies) and gitleaks (secrets), in a local git hook and in the CI file.
- Lockfile committed and dependency versions pinned.
- axe-core in automated tests, failing the build, only for projects with a web frontend.
- Optional, offered when the volume justifies it: load testing (for example k6).
