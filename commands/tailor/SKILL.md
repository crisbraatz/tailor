---
name: tailor
description: Entry point of Tailor. Reads the project's state and tells the user the next step in plain words (start a project, adopt an existing one, resume an interrupted session, or add, change or remove features). Use when the user types Tailor, asks what Tailor can do, or is unsure which Tailor command to use.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# Tailor

Follow command startup in `~/.tailor/app/core/README.md` first, then read the policies skill from
the selected directory.
Talk in the user's language; adapt to their profile when `.tailor/state.json` has one.

## Decide the next step

1. **Interrupted session** — `.tailor/session/lock.json` exists → tell the user what was in progress (command,
   tool, when) and offer to resume (`tailor-resume-session`) or discard it (explicit confirmation).
2. **No `.tailor/state.json`**, or `initialized` is not `true`:
   - The branch has only root `.git*` files or existing community files described in
     [open-source.md](~/.tailor/app/core/open-source.md) → suggest
     `tailor-new-project`.
   - Otherwise → suggest `tailor-adopt-project`.
3. **Initialized project** → summarize the project in two sentences from `project.md`, mention pending items
   (inherited warnings, readability debt) when present, and if newer Tailor project settings remain
   undecided ([migrations](~/.tailor/app/core/migrations.md)), add one short, non-blocking sentence in
   plain words (without naming internal files) letting the user know they can configure them whenever
   relevant. Then explain the commands:

| Command | When to use it (say it in the user's words) |
|---|---|
| `tailor-add-feature` | Something new the product does not do yet. |
| `tailor-change-feature` | Change or fix something the product already does. |
| `tailor-remove-feature` | Take something out of the product. |
| `tailor-update-stack` | Check and apply new versions of the technologies. |
| `tailor-update-skills` | Refresh the project's technology and style guidance. |
| `tailor-save-mode` | Choose between saving straight to the default branch or to a branch per change. |
| `tailor-resume-session` | Continue something that stopped (quota, closed window). |

If the user describes what they want instead of picking a command, classify it (new, change, removal) and
start that command's skill, confirming with one question.

Explain how to invoke commands in the running tool using `invocation` from its adapter
(`~/.tailor/app/adapters/<id>/adapter.json`).
