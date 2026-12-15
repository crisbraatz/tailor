# Checkpoints, lock and resuming

`.tailor/session/` is local to this computer and never committed. Resuming works across AI tools on the
same computer (for example Claude Code runs out of quota and Codex continues), not across computers.

## Lock

When a command starts, create `session/lock.json`:

```json
{ "command": "tailor-add-feature", "tool": "claude-code", "startedAt": "2026-11-27T14:00:00Z", "lastCheckpoint": "2026-11-27T14:32:10Z" }
```

If a lock already exists when any command starts, tell the user which command is in progress, started by
which tool and when, and offer: **resume** it (`tailor-resume-session`) or **discard** it. Discarding loses
that progress and needs an explicit confirmation. The lock never expires on its own.

## Checkpoint

`session/checkpoint.json`, rewritten after every interview answer, every finished task and every step:

```json
{
  "command": "tailor-new-project",
  "step": "interview",
  "detail": "technology choices: backend approved, frontend pending",
  "next": "ask about the frontend technology",
  "slug": null,
  "attempts": { "T3": 1 },
  "activeTask": { "id": "T4", "batch": 2, "mode": "pair" },
  "brandApproval": { "phase": "concept", "approved": false, "assets": [".tailor/session/brand-options/option-1.svg"] },
  "screenApproval": { "asked": true, "approved": false },
  "updatedAt": "2026-11-27T14:32:10Z"
}
```

`activeTask` is optional and records the current task ID, batch number, and execution `mode` (`agent`,
`pair`, or `human`) when paused mid-execution or waiting on a `pair`/`human` step, so resuming continues
at that exact task and mode without repeating completed work.

`brandApproval` exists when Tailor generated brand options or derived brand assets awaiting user
approval ([design.md](design.md)): `phase` is `"concept"` (initial 3 logo options) or `"assets"`
(final generated `brand/` files), `approved` turns true once explicitly confirmed, and `assets` lists
the already-generated files so resuming returns directly to the pending approval without regenerating
or asking twice.

`screenApproval` exists only when the command touches screens ([design.md](design.md)): `asked` is the
user's answer to "approve the screens before saving?", `approved` turns true once they approve.

Write a checkpoint immediately, before anything else, when you notice signs that your tool's usage limit
or context is about to run out. Keep `checkpoint.json` compact (`<= 8 KB` hard ceiling per
[state.md](state.md#context-size-budgets)): store only structured progress, short summaries, and paths —
never raw conversation transcripts, diffs, or command logs. Trimming older `project.md` History rows
beyond the last 20 preserves every fact needed for resume and adoption.

## Resuming

1. Read `lock.json`, `checkpoint.json`, `interview.md` and `plan.md`.
2. Report concisely using the recovery framing in [interventions.md](interventions.md#standardized-recovery-format):
   where things stopped and what is already saved ("You were on question 7 of the new project interview,
   about the frontend; your earlier answers are saved"). Never re-ask facts already recorded in
   `interview.md` or already confirmed in `brandApproval`/`screenApproval`.
3. Update `lock.json` → `tool` to the current tool.
4. Continue from `next`, following the original command's skill. If `plan.md` contains legacy tier labels
   (`high`, `medium`, `low`), map `high` to `plan` and `medium`/`low` to `execute` ([tiers.md](tiers.md)).
   Legacy tasks in `plan.md` without `mode:` default to `agent`, and without `depends:` run in listed order.
   If `activeTask` indicates a paused `pair` or `human` task, resume directly into that interaction without
   repeating earlier completed batches.
   If the user has only typed the command in this tool, talk in the language of the user's earlier answers
   quoted in `session/interview.md`; switch as soon as the user writes.
