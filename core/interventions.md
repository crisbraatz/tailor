# Human interventions, preferences, and recovery

Tailor reduces avoidable back-and-forth while keeping every high-risk approval explicit and transparent
for both laypersons and technical users.

## Three intervention categories

| Category | What belongs here | Rule |
|---|---|---|
| **A. Protected explicit gates** | Generation-time brand approval (3 logo options + final `brand/` and derived assets), feature removal and destructive data changes (with impact summary and backup/migration guide), machine permissions (`sudo`, UAC, installing/updating Git, Node.js LTS, or toolchains) and `tailor uninstall`, protected Git/session boundaries (discarding `lock.json`, PR/MR in `branch` mode, blocked push), and explicit user approval of every level 2 skill before storing it in a project. | **Never skipped or auto-approved.** |
| **B. Contextual decisions** | Missing or ambiguous interview facts, ambiguous command/feature classification, condensed vs. one-by-one review style for multi-item approvals, `screenApproval` when screens change, one-time machine preferences (`profile`, `skillCatalog`), and optional MCP opt-in. | **Asked only when missing, ambiguous, or pertinent**; never repeat facts already stated unambiguously or saved in `.tailor/` / `~/.tailor/`. |
| **C. Notices and host prompts** | `tailor` status overview, local-only repository notice, offline skill-catalog freshness disclosure, session model startup notices, and client-imposed sandbox prompts. | **Non-blocking notifications** (clearly distinguished from Tailor decisions). |

## Machine-level preferences (`$TAILOR_HOME/preferences.json`)

Machine-level personal preferences live in `$TAILOR_HOME/preferences.json` (default
`~/.tailor/preferences.json`), outside `app/` so they survive automatic updates and are never committed
to any project repository:

```json
{
  "schemaVersion": 1,
  "profile": "layperson",
  "skillCatalog": true
}
```

- **`profile`** (`"layperson"` or `"professional"`): asked **once** on the first project (or first
  project after upgrading to this Tailor version) and reused across all projects on this computer. Takes
  precedence over any legacy `profile` recorded in `.tailor/state.json`.
- **`skillCatalog`** (`true` or `false`): asked **once** on the first project (or first project after
  upgrading) whether Tailor may store and reuse vetted, open-license level 2 technology skills across
  projects in `$TAILOR_HOME/skill-catalog/` ([skill-catalog.md](skill-catalog.md)). When `false`,
  Tailor neither reads nor writes the local catalog.
- **Optional MCP integrations** (`$TAILOR_HOME/mcp-state.json`): asked **once** on the first project (or
  first project after upgrading) inside `tailor-new-project` or `tailor-adopt-project`, and managed
  anytime through `tailor-preferences` ([mcp.md](mcp.md)).
- **Viewing and updating preferences (`tailor-preferences`)**: users can inspect and change machine-level
  preferences (`profile`, `skillCatalog`, optional MCP integrations) anywhere — and, inside an initialized
  project, also update project-level preferences (`saveMode` and `readmeAudience`) — through the
  lightweight `tailor-preferences` AI command without editing JSON files manually.
- Conversation language is **never** stored; Tailor always detects and mirrors the user's current
  language.

## Condensed vs. one-by-one review (multi-item approvals)

Whenever Tailor presents multiple items for explicit approval in:
- **Level 2 skills** (technology and style skills in `tailor-new-project`, `tailor-adopt-project`,
  `tailor-add-feature`, or `tailor-change-feature`),
- **Acceptance criteria** (Given/When/Then criteria in feature interviews), or
- **Threat modeling** (threats and mitigations for sensitive features):

1. **Single item (`1` item)**: present the full details directly and ask for approval — never add a
   format-choice prompt for one item.
2. **Multiple items (`2+` items)**:
   - For Level 2 skills when `skillCatalog` is `true`, announce upfront which proposed skills are
     already verified in the local catalog.
   - Ask once how the user wants to review this batch:
     - **Condensed list (all at once)** — one concise line per item (including source, purpose, and
       whether it is reused from the local catalog or newly generated/fetched), letting the user approve
       all or exclude/adjust specific items; or
     - **One by one with full details** — presenting each item individually and waiting for each answer.
   - **Never save this review-style choice across projects**: every project or multi-item batch picks
     freely on the spot, and explicit approval is always required before storing anything.

## Standardized recovery format

Whenever Tailor stops because of the two-attempt failure limit, a sandbox blocking Git/hooks, an
external CI blocker, a missing toolchain, or an interrupted session lock ([pipeline.md](pipeline.md),
[resume.md](resume.md), [safety.md](safety.md)), always present four concise parts adapted to `profile`:

1. **Where we stopped**: the command, step, and active task/mode, confirming that the checkpoint is
   saved.
2. **What already succeeded**: completed tasks or gates so the user knows no progress was lost.
3. **Why it stopped**: plain-language cause for a layperson, or exact error and likely root cause for a
   professional.
4. **Next options**: 2–3 concrete options with **one recommended** (including exact commands to run
   outside the sandbox when Git is blocked).

## Interaction count comparison (baseline vs. current)

| Journey | User profile | Baseline (`1.1.0`) | Current | Main reductions |
|---|---|---|---|---|
| New project (5 tech/style skills, clear opening prompt) | Layperson / Professional | ~24–28 turns | ~14–18 turns | `profile` & `skillCatalog` remembered once on machine; stated opening facts reused; `local + production` default for simple/solo projects; condensed option for 2+ Level 2 skills (still explicit consent). |
| Add feature (4 acceptance criteria, 3 threats) | Layperson / Professional | ~14–16 turns | ~6–8 turns | Reads `project.md` index instead of all `features/*.md`; condensed vs. 1-by-1 choice for acceptance criteria and threat modeling; reuses stated facts. |
| Change named feature (10+ features in project) | Layperson / Professional | ~8–10 turns | ~4–6 turns | Skips redundant classification on exact unambiguous match; otherwise shows Top 10 most recent features from `project.md` index before opening `features/<slug>.md`. |
| Resume after failure / quota limit | Layperson / Professional | 2–4 turns (re-explaining context) | 1–2 turns | Structured 4-part recovery, `activeTask` mode resume, zero re-asking of checkpointed answers. |
