---
name: tailor
description: Entry point of Tailor. Reads the project's state, shows a quick status overview, and tells the user the next step in plain words (start a project, adopt an existing one, resume an interrupted session, or add, change or remove features). Use when the user types Tailor, asks what Tailor can do, or is unsure which Tailor command to use.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# Tailor

Follow command startup in `~/.tailor/app/core/README.md` first, then read the policies skill from
the selected directory.
Talk in the user's language; adapt to their profile from `$TAILOR_HOME/preferences.json` (or
`.tailor/state.json` when present).

This command is **read-only**: never modify files, never acquire `.tailor/session/lock.json`, and skip
the heavy-command session model startup guard ([tiers.md](~/.tailor/app/core/tiers.md)).

## Decide the next step

1. **No `.tailor/state.json`**, or `initialized` is not `true` (and no `.tailor/session/lock.json`):
   - Stay direct with zero extra noise:
     - The branch has only root `.git*` files or existing community files described in
       [open-source.md](~/.tailor/app/core/open-source.md) → suggest `tailor-new-project`.
     - Otherwise → suggest `tailor-adopt-project`.
2. **Initialized project (or interrupted session)** → open with a concise, profile-adapted **status
   overview** (at most 5–6 short lines, speaking in plain outcomes without narrating internal filenames):
   - **Project & stack**: name, platforms, and core technologies (from `project.md` and `state.json`).
   - **Progress**: number of delivered features (from `project.md` → Features) and last finished command
     with date (from `state.json` → `lastCommand`), when available.
   - **Pending**: inherited warnings baseline and open readability debt count (from `state.json` →
     `pending`), or `"none"` when clean.
   - **Session**: if `.tailor/session/lock.json` exists, highlight what was interrupted (command, tool,
     when) and offer **resume** (`tailor-resume-session`) or **discard** (explicit confirmation).
   - **Next step**: one concrete recommended command (for example `tailor-resume-session` when paused,
     `tailor-add-feature` when no features are delivered yet, or picking from the commands below).
   - If newer Tailor project settings remain undecided ([migrations](~/.tailor/app/core/migrations.md)),
     add one short, non-blocking sentence in plain words letting the user know they can configure them
     whenever relevant.

Then, when no interrupted session needs an immediate resume/discard choice, list the available commands:

| Command | When to use it (say it in the user's words) |
|---|---|
| `tailor-add-feature` | Something new the product does not do yet. |
| `tailor-change-feature` | Change or fix something that already exists. |
| `tailor-remove-feature` | Take something out of the product. |
| `tailor-update-stack` | Check and apply new versions of the technologies. |
| `tailor-update-skills` | Refresh the project's technology and style guidance. |
| `tailor-preferences` | View or change your preferences for this computer (profile, local skill catalog, optional MCPs) and this project (save mode, README reader). |
| `tailor-resume-session` | Continue something that stopped (quota, closed window). |

If the user describes what they want instead of picking a command, classify it (new, change, removal) and
start that command's skill, confirming with one question.

Explain how to invoke commands in the running tool using `invocation` from its adapter
(`~/.tailor/app/adapters/<id>/adapter.json`).
