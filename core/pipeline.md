# Pipeline

Every command runs these steps. Write the checkpoint at the end of each one.

| # | Step | Who | Output |
|---|---|---|---|
| 1 | **Guard** | orchestrator | Preconditions checked; lock acquired ([resume.md](resume.md)) |
| 2 | **Interview** | orchestrator (talks to the user) | `session/interview.md`, confirmed summary |
| 3 | **Plan** | `plan` tier | `session/plan.md` |
| 4 | **Execution** | `execute` tier (plus `pair`/`human` tasks when planned) | Code, tests, configuration, evidence |
| 5 | **Review** | `plan` tier + `execute` tier | Gates passed, `git diff` verified, acceptance ledger complete |
| 6 | **Save** | orchestrator | `project.md` and `features/<slug>.md` updated, commit/push, `session/` deleted |

## 3. Plan

The confirmed interview summary is the user's approval. Do not ask the user to approve the plan; from here
until the save, ask only when something new needs permission ([safety.md](safety.md)), when a planned
`pair` or `human` task requires the user, or when the attempt limit is reached.

`session/plan.md` groups small, verifiable tasks (thin vertical slices) into ordered **batches** computed
from explicit task dependencies (`depends:`). Tasks with no mutual dependency share a batch so tools that
support parallel workers can run them concurrently. Each task declares its model `tier` (`plan` or
`execute`), execution `mode` (`agent`, `pair`, or `human`, defaulting to `agent`), and `depends` (`none`
or comma-separated task IDs from earlier batches):

```markdown
### Batch 1 (parallel)

- [ ] T1 — Define order schema · tier: execute · mode: agent · depends: none · status: todo
  - Acceptance: AC-1 — order records store id, items, total, and status.
  - Skills: tech/dotnet, style/dotnet, data-modeling-and-migrations
  - Files: src/Orders/Order.cs
- [ ] T2 — Add order validation rules · tier: execute · mode: agent · depends: none · status: todo
  - Acceptance: AC-2 — empty orders are rejected with a clear message.
  - Skills: tech/dotnet, style/dotnet, testing-strategy
  - Files: src/Orders/OrderValidator.cs
- Integration check: build and run unit tests for `Orders` after parallel batch completes.

### Batch 2

- [ ] T3 — Persist orders through the API · tier: execute · mode: agent · depends: T1, T2 · status: todo
  - Acceptance: AC-1, AC-2 — an order created through the API is stored and returned by id.
  - Skills: tech/dotnet, style/dotnet, owasp-secure-coding (api)
  - Files: src/Orders/OrderEndpoints.cs
```

Statuses: `todo`, `doing`, `done`, `failed`. Update the status as each task moves.

### Execution modes (`agent`, `pair`, `human`)

Choose the mode independently of the model tier (`plan` or `execute`):

- **`agent`** *(default)*: an autonomous worker implements and checks the task.
- **`pair`**: runs interactively in the orchestrator session with the user, confirming state-changing
  actions (for example live visual fine-tuning or hardware/simulator debugging).
- **`human`**: owner-only work Tailor cannot or must not perform (creating external accounts, entering CI
  secrets, running a screen-reader check on a physical device). Present concise, profile-adapted steps and
  clear verification criteria, and mark the task `done` only after the user confirms.

If the plan includes any `pair` or `human` task, state the planned split briefly in plain language before
starting execution (for example: *"Tailor will handle 4 steps on its own and work with you on 1 step"* —
never narrating internal filenames). When every task is `agent`, begin execution immediately with zero
extra stops.

## 4. Execution

- Run batches in order; within a batch of two or more `agent` tasks, run independent tasks in parallel when
  the AI tool supports concurrent workers (one worker per task).
- Workers load only the focused briefing for their single task: its acceptance criteria, target files,
  skills, exemplar ([readability.md](readability.md)), and policies.
- Tests come with the code that needs them (following `testing-strategy`).
- **Parallel-only integration checkpoint**: after any batch that ran **two or more tasks in parallel**, run
  an integration check (build and affected tests plus conflict verification) before starting the next batch
  so parallel outputs fit together cleanly. After a **single-task batch**, skip the extra integration
  checkpoint — the task's own checks are sufficient.
- Checkpoint `.tailor/session/checkpoint.json` after every completed task and before handing off to a
  `pair` or `human` task ([resume.md](resume.md)).

## 5. Review — quality gates

Run in this order. A gate that fails sends the work back to execution; see the attempt limit below.

1. **Formatter** — the project's formatter leaves no diff (using the same command as CI).
2. **Analyzers** — clean locked dependency install, build/startup check, and lint with every warning treated as an error (using the same commands as CI).
3. **Tests** — the full suite passes; regression included (at scaffold time, verify documented empty-suite mode or a single startup/health-check smoke test per [ci.md](ci.md)).
4. **Readability review** — `plan` tier, inspecting the actual `git diff` against [readability.md](readability.md) and the project exemplar.
5. **Independent diff, security, accessibility, and acceptance review** — `plan` tier inspects the actual
   `git diff` and real test/gate output independently (never relying solely on a worker's verbal summary):
   - Security and correctness: `differential-review`, `insecure-defaults`, and `sharp-edges` (Trail of
     Bits), `owasp-secure-coding` (including `runtime-boundaries.md` when applicable), `testing-strategy`,
     and CI config validation ([ci.md](ci.md)) when workflows changed.
   - Accessibility: `accessibility` (web-quality, for web) or `platform-accessibility` (mobile/desktop).
   - **Acceptance criteria verification ledger**: map every agreed `AC-N` criterion from the interview /
     `features/<slug>.md` to its verification `Method` (`automated` or `human`), concrete `Evidence` (the
     test name/command that ran and passed, or the explicit human check for subjective visual, audio, or
     assistive-technology outcomes), and `Verdict` (`passed`, `failed`, or `pending`). **Save is blocked**
     until every agreed criterion has concrete evidence and `Verdict: passed`; any missing proof, `pending`,
     or `failed` criterion returns to execution under the attempt limit.
6. **Scanners** — OSV-Scanner (dependencies) and gitleaks (secrets) when the project has them (using the
   same commands as CI). Triage reported CVEs or dependency findings with `vulnerability-triage-brocards`.
7. **Visual review** — when screens changed: screenshots at every breakpoint, critiqued against
   `.tailor/design.md` and the references ([design.md](design.md)).

## Attempt limit

At most **two attempts** for any failure (failing test, broken build, tool that does not install, gate
that rejects, or missing acceptance proof). Every fix counts, including a fix made after the user reports
the output of a command they ran for you; the same failure coming back after two fixes means stop and ask.
Record the failure in the checkpoint first, then stop and report using the standardized 4-part recovery
format in [interventions.md](interventions.md#standardized-recovery-format) (where we stopped, what
already succeeded, why it stopped adapted to `profile`, and concrete next options with one recommended).

## 6. Save

First compare the intended result to the preflight baseline. If no durable change
remains, skip metadata updates and saving, close only this command's session and
report the no-op. Apply this rule to every command, including stack and skill refreshes.

1. **Screen approval** — if the user asked to approve the screens, show them and wait for explicit
   approval before anything below ([design.md](design.md)).
2. Update `project.md` and `features/<slug>.md` (including the completed `## Verification` ledger with
   every criterion marked `passed` and backed by evidence), plus ADRs and business skills as required.
3. Set `state.json` → `lastCommand`, and backfill any missing additive `.tailor/` fields or files with
   verifiable repository facts and explicit undecided defaults
   ([migrations.md](migrations.md#additive-state-evolution-same-schemaversion)).
4. Commit and push following [git.md](git.md).
5. Delete the `.tailor/session/` folder itself, not only its contents (this also releases the lock).
6. Tell the user, in their language and profile, what was done and what they can do next. When a remote
   push triggers a first CI run and host checks are observable, follow and diagnose it per
   [ci.md](ci.md#4-observing-the-first-run-and-diagnosing-failures). State only what you verified: never
   say something was installed, updated, pushed, passed in CI, or deployed unless you ran or observed it
   succeed, label unverified remote CI explicitly, and never refer to versions or installations that do
   not exist.
