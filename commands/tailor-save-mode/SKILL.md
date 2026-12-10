---
name: tailor-save-mode
description: Switches how Tailor saves work in a project between committing and pushing straight to the default branch and creating one branch per command for a later pull or merge request. Use when the user wants to change how Tailor commits or wants branches instead of direct saves.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-save-mode

1. Follow [command startup](~/.tailor/app/core/start.md), then read `~/.tailor/app/core/README.md`,
   `~/.tailor/app/core/git.md`, `~/.tailor/app/core/migrations.md`, and the policies skill from the
   selected directory.
2. Read `.tailor/state.json` → `saveMode` and `repository` (missing project state → explain that the
   project needs `tailor-new-project` or `tailor-adopt-project` first, and stop). Backfill verifiable
   repository facts (`host`, `provider`, `defaultBranch`) from git when missing, without inventing
   undecided answers. Let `<defaultBranch>` be `repository.defaultBranch` (falling back to `main`).
3. If this project comes from an older Tailor version and repository visibility, collaboration, or
   protection expectations are still undecided (`"unknown"` or `null`), confirm only the missing context
   one question at a time (adapted to `profile`, speaking in outcomes rather than filenames) before
   recommending the matching save mode and protections ([migrations](~/.tailor/app/core/migrations.md)).
4. Explain both modes in the user's words (and `profile`), noting which one is active and which fits
   their repository policy:
   - `main`: every finished command is committed and pushed straight to `<defaultBranch>`.
   - `branch`: every finished command goes to its own branch (`tailor/<type>/<slug>`) from
     `<defaultBranch>` and is pushed; the user opens the pull or merge request on their hosting service
     (Tailor only uses git and does not integrate with hosting APIs).
5. Ask which mode they want (one question, with a recommendation when policy favors `branch`). If
   unchanged and no undecided repository policy was confirmed, stop.
6. Update `.tailor/state.json` (`saveMode` and any newly confirmed `repository` fields) and
   `project.md`. When `repository.host` is not `"none"` and repository protections were confirmed or
   changed, write or refresh `docs/repository.md` from
   `~/.tailor/app/templates/project/repository-guide.md`. Commit (`chore: switch tailor save mode to
   <mode>` or `chore: update repository policy and save mode`) and push using the **previous** mode for
   this one commit. Point to the repository protection guide in the final message if it was created or
   updated.
