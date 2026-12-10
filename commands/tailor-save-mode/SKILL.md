---
name: tailor-save-mode
description: Switches how Tailor saves work in a project between committing and pushing straight to main (default) and creating one branch per command for a later merge request. Use when the user wants to change how Tailor commits or wants branches instead of main.
allowed-tools: Read(~/.tailor/**)
license: MIT
---

# tailor-save-mode

1. Follow the command startup procedure in [core/README.md](~/.tailor/app/core/README.md), then read
   `~/.tailor/app/core/git.md` and the policies skill.
2. Read `.tailor/state.json` → `saveMode` (missing project state → explain that the project needs
   `tailor-new-project` or `tailor-adopt-project` first, and stop).
3. Explain both modes in the user's words and which one is active:
   - `main`: every finished command is committed and pushed to `main`.
   - `branch`: every finished command goes to its own branch (`tailor/<type>/<slug>`) and is pushed; the
     user opens the merge request on their hosting service (Tailor does not integrate with it).
4. Ask which mode they want (one question). If unchanged, stop.
5. Update `state.json` → `saveMode`, commit (`chore: switch tailor save mode to <mode>`) and push, using the
   **previous** mode for this one commit.
