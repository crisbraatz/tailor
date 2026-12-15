---
name: tailor-preferences
description: Views and updates Tailor preferences for this computer (user profile, local technology skill catalog, optional MCP integrations) and, inside an initialized project, project preferences (save mode and primary README reader). Use when the user wants to view or change Tailor settings, switch between layperson and professional mode, toggle the local skill catalog or optional MCPs, or change how a project saves commits.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-preferences

Follow [command startup](~/.tailor/app/core/start.md), then read `~/.tailor/app/core/README.md`,
`~/.tailor/app/core/interventions.md`, `~/.tailor/app/core/mcp.md`, `~/.tailor/app/core/git.md`,
`~/.tailor/app/core/project-readme.md`, `~/.tailor/app/core/migrations.md`, and the policies skill from
the selected directory.

This is a **lightweight** command: skip the heavy-command session model startup guard
([tiers.md](~/.tailor/app/core/tiers.md)), and never acquire `.tailor/session/lock.json`.
Talk in the user's detected language (never store it); adapt depth to `profile`.

## 1. Read current state

1. **Machine-level preferences**:
   - Read `$TAILOR_HOME/preferences.json` (`profile`, `skillCatalog`) if it exists (default `TAILOR_HOME`
     is `~/.tailor` on macOS/Linux, `%USERPROFILE%\.tailor` on Windows).
   - Check optional MCP server status by running `tailor __mcp list` (or reading `$TAILOR_HOME/mcp-state.json`
     and `~/.tailor/app/mcp.json` when the CLI is unavailable).
2. **Project-level preferences** (only when `.tailor/state.json` exists with `"initialized": true`):
   - Read `.tailor/state.json` → `saveMode`, `readmeAudience`, and `repository`.
   - When outside a Tailor project (or `initialized` is not `true`), omit the project block completely.

## 2. Show preferences in two short blocks

Present the current settings in plain words adapted to `profile` (never narrate internal JSON file paths):

1. **This computer** (always shown):
   - **Communication style (`profile`)**: Layperson (plain words) or Professional (technical detail), or
     *not set yet*.
   - **Reusable local technology skill catalog (`skillCatalog`)**: On or Off, or *not set yet*.
   - **Optional MCP integrations**: each server from `mcp.json` (such as `chrome-devtools`) with its
     current status (`enabled` / `disabled`) and a one-line explanation of what it does.
2. **This project** (shown only inside an initialized Tailor project):
   - **Save mode (`saveMode`)**: direct on `<defaultBranch>` (`main`) or one branch per change (`branch`),
     where `<defaultBranch>` is `repository.defaultBranch` (falling back to `main`).
   - **Primary README reader (`readmeAudience`)**: `end-user`, `developer`, `operator`, `contributor`, or
     *not set yet*.

Ask **one question**: which preference the user wants to change (or whether everything looks good as-is).
If nothing needs to change, stop cleanly without editing any files.

## 3. Apply the requested change

Ask **one question at a time** for any follow-up confirmation:

### A. Machine-level preferences (survive Tailor updates, apply across all projects)

- **Profile (`layperson` | `professional`)** or **Local skill catalog (`true` | `false`)**:
  - Reject any invalid value; never persist conversation language (`language`) or batch review format
    (`reviewStyle`).
  - Update `$TAILOR_HOME/preferences.json` atomically (`schemaVersion: 1`, write temporary file then
    rename), preserving any other valid fields.
  - Takes effect immediately across all projects; never touches project repositories.
- **Optional MCP integrations** (for example `chrome-devtools`):
  - **Enable**: run `tailor __mcp enable <name>` (one command; respects machine permissions if Node.js
    LTS needs installing or updating, preserves every existing user-managed MCP entry across detected AI
    tools, and records only Tailor-managed entries in `$TAILOR_HOME/mcp-state.json`).
  - **Disable**: run `tailor __mcp disable <name>` (removes only Tailor-managed entries; never touches
    user-managed entries).
  - Always remind the user in plain words to **open a new AI session** so the AI tool loads the updated
    MCP server configuration.

### B. Project-level preferences (only inside an initialized Tailor project)

- **Save mode (`main` | `branch`)**:
  1. Backfill verifiable repository facts (`host`, `provider`, `defaultBranch`) from git when missing,
     without inventing undecided answers. Let `<defaultBranch>` be `repository.defaultBranch` (falling
     back to `main`).
  2. If this project comes from an older Tailor version and repository visibility, collaboration, or
     protection expectations are still undecided (`"unknown"` or `null`), confirm only the missing
     context one question at a time (adapted to `profile`, speaking in outcomes rather than filenames)
     before recommending the matching save mode and protections
     ([migrations](~/.tailor/app/core/migrations.md)).
  3. Explain both modes in the user's words, noting which is active and which fits their repository
     policy:
     - `main`: every finished command is committed and pushed straight to `<defaultBranch>`.
     - `branch`: every finished command goes to its own branch (`tailor/<type>/<slug>`) from
       `<defaultBranch>` and is pushed; the user opens the pull or merge request on their hosting
       service (Tailor only uses git and never calls hosting APIs).
  4. Ask which mode they want (with a recommendation when policy favors `branch`). If unchanged and no
     undecided repository policy was confirmed, stop.
  5. Update `.tailor/state.json` (`saveMode` and any newly confirmed `repository` fields) and
     `.tailor/project.md`. When `repository.host` is not `"none"` and repository protections were
     confirmed or changed, write or refresh `docs/repository.md` from
     `~/.tailor/app/templates/project/repository-guide.md`.
  6. Commit (`chore: switch tailor save mode to <mode>` or `chore: update repository policy and save mode`)
     and push using the **previous** save mode for this one commit. Point to `docs/repository.md` in the
     final message if it was created or updated.
- **Primary README reader (`end-user` | `developer` | `operator` | `contributor`)**:
  1. Explain the four reader options in plain words ([project-readme](~/.tailor/app/core/project-readme.md))
     and confirm the choice.
  2. Update `.tailor/state.json` → `readmeAudience`.
  3. Ask one follow-up question: refresh `README.md` now for the new reader, or apply it on the next
     project change?
     - If **now**: update `README.md` following [project-readme](~/.tailor/app/core/project-readme.md)
       (verify every command, link, honest availability, and open-source badge order) and commit
       (`docs: refresh README for <audience>`).
     - If **later**: commit `.tailor/state.json` (`chore: set readme audience to <audience>`).

## 4. What is never edited here

Never offer to edit conversation language (always auto-detected), `platforms`, `environments`, `brand`,
`exemplar`, `pending`, or CLI installation metadata (`targets`, `links`, `version`).
