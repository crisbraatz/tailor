# Pipeline

Every command runs these steps. Write the checkpoint at the end of each one.

| # | Step | Who | Output |
|---|---|---|---|
| 1 | **Guard** | orchestrator | Preconditions checked; lock acquired ([resume.md](resume.md)) |
| 2 | **Interview** | orchestrator (talks to the user) | `session/interview.md`, confirmed summary |
| 3 | **Plan** | `plan` tier | `session/plan.md` |
| 4 | **Execution** | `execute` tier | Code, tests, configuration, evidence |
| 5 | **Review** | `plan` tier + `execute` tier | Gates passed |
| 6 | **Save** | orchestrator | `project.md` updated, commit/push, `session/` deleted |

## 3. Plan

The confirmed interview summary is the user's approval. Do not ask the user to approve the plan; from here
until the save, ask only when something new needs permission ([safety.md](safety.md)) or the attempt limit
is reached.

`session/plan.md` lists small, verifiable tasks (thin vertical slices), each with:

```markdown
- [ ] T3 — Persist orders  · tier: execute · status: todo
  - Acceptance: an order created through the API is stored and returned by id.
  - Skills: tech/dotnet, style/dotnet, owasp-secure-coding (api)
  - Files: src/Orders/...
```

Statuses: `todo`, `doing`, `done`, `failed`. Update the status as each task moves.

## 4. Execution

- One worker per task; independent tasks may run in parallel when the tool supports it.
- Workers load the skills the task names, the exemplar ([readability.md](readability.md)) and the policies.
- Tests come with the code that needs them (following `testing-strategy`).

## 5. Review — quality gates

Run in this order. A gate that fails sends the work back to execution; see the attempt limit below.

1. **Formatter** — the project's formatter leaves no diff (using the same command as CI).
2. **Analyzers** — clean locked dependency install, build/startup check, and lint with every warning treated as an error (using the same commands as CI).
3. **Tests** — the full suite passes; regression included (at scaffold time, verify documented empty-suite mode or a single startup/health-check smoke test per [ci.md](ci.md)).
4. **Readability review** — `plan` tier, see [readability.md](readability.md).
5. **Security, accessibility and correctness review** — `differential-review` and `insecure-defaults`
   (Trail of Bits), `owasp-secure-coding` (including `runtime-boundaries.md` when applicable),
   `accessibility` (web-quality, for web) or `platform-accessibility` (mobile/desktop), `testing-strategy`,
   CI config validation ([ci.md](ci.md)) when workflows changed, acceptance criteria and project rules.
6. **Scanners** — OSV-Scanner (dependencies) and gitleaks (secrets) when the project has them (using the
   same commands as CI). Triage reported CVEs or dependency findings with `vulnerability-triage-brocards`.
7. **Visual review** — when screens changed: screenshots at every breakpoint, critiqued against
   `.tailor/design.md` and the references ([design.md](design.md)).

## Attempt limit

At most **two attempts** for any failure (failing test, broken build, tool that does not install, gate
that rejects). Every fix counts, including a fix made after the user reports the output of a command they
ran for you; the same failure coming back after two fixes means stop and ask. Then stop and ask the user — plain words for a layperson; error, likely cause and options
for a professional. Record the failure in the checkpoint first.

## 6. Save

1. **Screen approval** — if the user asked to approve the screens, show them and wait for explicit
   approval before anything below ([design.md](design.md)).
2. Update `project.md` (and features, ADRs, business skills as the command requires).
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
