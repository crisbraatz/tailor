# Skills

## Three levels

| Level | Scope | Where | Who changes it |
|---|---|---|---|
| 1 — global | every project | `~/.tailor/app/skills/` | only Tailor releases |
| 2 — project technology and style | one project | `.tailor/skills/tech/`, `.tailor/skills/style/` | new-project, adopt-project, add/change/remove-feature, update-skills, update-stack |
| 3 — project business | one project | `.tailor/skills/business/` | new-project, adopt-project, add/change/remove-feature |

Global skills are never linked into the AI tools directly: commands load them by path at the step that
needs them (routing below). This keeps skills with similar descriptions from competing.

## Level 1 catalog

| Skill | Path under `~/.tailor/app/skills/` |
|---|---|
| Policies | `own/tailor-policies/` |
| Design patterns and refactoring | `own/design-patterns/` |
| Secure coding (web, API, mobile, threat modeling, personal data) | `own/owasp-secure-coding/` |
| Mobile and desktop accessibility | `own/platform-accessibility/` |
| 26 engineering skills (Addy Osmani) | `vendor/addyosmani-agent-skills/<name>/` |
| Web accessibility (build) and Core Web Vitals | `vendor/addyosmani-web-quality/accessibility/`, `.../core-web-vitals/` |
| Security audit (Trail of Bits) | `vendor/trailofbits/<name>/` |
| Visual design direction (Anthropic) | `vendor/anthropics-skills/frontend-design/` |
| Web interface guidelines (Vercel) | `vendor/vercel-web-design/web-design-guidelines/` |
| Interaction, motion, gestures, mobile web, worst-case UI data, prototypes and design rules (Emil Kowalski) | `vendor/emilkowalski-skills/<name>/` (14 skills; routing in [design.md](design.md)) |

## Routing: which skills each step loads

| Step | Always | When it applies |
|---|---|---|
| Interview | policies, `interview-me`, `idea-refine`; screens: `animation-vocabulary` | `spec-driven-development` (features); threat modeling in `owasp-secure-coding` (sensitive data, money, authentication) |
| Plan | `planning-and-task-breakdown`, `design-patterns`, `api-and-interface-design` | `constraint-driven-development`, `documentation-and-adrs` (ADR needed); screens: `frontend-design` ([design.md](design.md)) |
| Execution | project style and tech skills, exemplar, `incremental-implementation`, `test-driven-development`, `source-driven-development` | web: `accessibility` (web-quality), `frontend-ui-engineering`, `core-web-vitals`; mobile/desktop: `platform-accessibility`; screens: `frontend-design`, `emil-design-eng`, `break-ui` (user data), motion skills ([design.md](design.md)), web: `web-design-guidelines`; services: `observability-and-instrumentation`; `supply-chain-risk-auditor` before adding a dependency |
| Review | `code-review-and-quality`, `code-simplification`, `differential-review`, `insecure-defaults`, `sharp-edges`, `owasp-secure-coding` | web: `accessibility-engineering`, `web-design-guidelines`; screens: visual review with `frontend-design`, `review-animations` (motion changed), `break-ui`, `find-animation-opportunities`, `remove-animations`; screen approval: `prototype` (comparing directions), `learn-taste`; `performance-optimization` when volume is high |
| Save | `git-workflow-and-versioning` | `open-sourcing` before a repository becomes public |
| Adopt | `audit-context-building` | — |
| Failures | `debugging-and-error-recovery` | — |
| Delivery | `ci-cd-and-automation`, `shipping-and-launch` | `deprecation-and-migration` (removals, upgrades) |

## Level 2: finding technology and style skills

1. **Official source only**: the current owner of the technology (company or person). Example: .NET →
   Microsoft, Angular → Google, Android → Google, Spring → Broadcom/the Spring team.
2. **No official skill**: read the most recent official documentation and write the skill from it, with
   links. Record `generatedFrom` (URL and documentation version).
3. **Versions**: latest LTS → otherwise latest STS → never beta, RC or preview. Applies to every
   technology, framework, library and package.
4. **Vetting before offering** (OWASP Agentic Skills Top 10): read the whole skill folder, including hidden
   files, scripts and binaries. Reject skills that run network calls, touch credentials, or contain
   instructions unrelated to their stated purpose. Pin the exact commit or version.
5. **Present each skill** to the user one at a time: source, what it is for in plain words, and why the
   project needs it. The user accepts or declines, and you wait for that answer before the next skill. A
   skill without an explicit yes in this conversation is never stored, generated skills included.
6. **License**: open licenses are copied into `.tailor/skills/tech|style/<name>/` with their license file.
   Skills without an open license (for example skills bundled with Xcode) are **never committed**: store
   only a reference in `.tailor/skills/references.json` (name, tool, tool version, export command) and
   export them on each machine into `.tailor/skills/local/`.

Every level 2 skill folder carries `SOURCE.md`: origin URL, owner, license, pinned commit or documentation
version, date, and `generated: true|false`.

## Style skills: mandatory format

`.tailor/skills/style/<technology>/` contains `SKILL.md`, `formatter` configuration, `analyzers`
configuration with every style rule as an error, `idioms.md` and `references.md`. See
[readability.md](readability.md) for the source hierarchy and contents.

## Platform matrix

| Platform | Global (level 1) | Project (level 2, official) |
|---|---|---|
| Web | addyosmani accessibility and core-web-vitals; axe-core in tests; `frontend-design`, `web-design-guidelines`, `emil-design-eng`, `break-ui`, `mobile-native`, `animation-performance` | framework skills |
| API | `owasp-secure-coding` → API section | framework skills |
| Mobile | `owasp-secure-coding` → mobile section; `platform-accessibility` → mobile; `frontend-design`, `emil-design-eng`, `break-ui`, `gestures`, `apple-design` | Apple: Xcode skills (exported locally); Android: `android/skills` |
| Desktop | `platform-accessibility` → desktop; `frontend-design`, `emil-design-eng`, `break-ui` | Electron: generated from its official security checklist; native: generated from official docs |
| CLI | Trail of Bits `insecure-defaults`, `supply-chain-risk-auditor` | language skills |

## Level 3: business skills

Created at the end of the `tailor-new-project` interview from the business summary: goal, glossary,
business rules and main entities. `tailor-add-feature`, `tailor-change-feature` and
`tailor-remove-feature` add, enrich or remove them. Written in en-US, in the project's domain words.

## Mandatory tools in every scaffold

- OSV-Scanner (dependencies) and gitleaks (secrets), in a local git hook and in the CI file.
- Lockfile committed and dependency versions pinned.
- axe-core in automated tests, failing the build, only for projects with a web frontend.
- Optional, offered when the volume justifies it: load testing (for example k6).
