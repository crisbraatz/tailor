# `.tailor/` format migrations

`state.json` → `schemaVersion` records the format of a project's `.tailor/` folder.

## On every command start

- `schemaVersion` lower than the installed Tailor's version → show the user what will change, ask for
  approval, apply each migration in order (v1 → v2 → …), commit it separately
  (`chore: migrate .tailor to schema vN`), then continue with the command.
- `schemaVersion` higher than the selected protocol supports → rerun the internal startup preflight
  with `--schema` once to bypass the daily interval and select the newest available signed release.
  Reread its command and migration rules. If the resulting protocol still cannot read the project or
  safely resume the checkpoint, stop, preserve the checkpoint, and explain the incompatibility and
  the official installation or client refresh needed. If the new protocol resumes an existing
  checkpoint safely, write the new snapshot version to its session pin.
- Equal → continue.

## Current schema: 1

| Version | Changes |
|---|---|
| 1 | Initial format ([state.md](state.md)), including additive optional fields (`repository`, `readmeAudience`). |

Each future breaking migration adds a row here and a section describing the exact file changes.

## Additive state evolution (same `schemaVersion`)

When a newer Tailor release adds optional fields to `.tailor/state.json`, new sections to `project.md`,
or new metadata files inside `.tailor/` without breaking older projects:

1. **Backfill on the next mutating command**: create missing `.tailor/` files and fill missing fields
   using two sources:
   - **Verifiable repository facts** first (for example `repository.host`, `repository.provider` when
     recognizable from the remote URL, and `repository.defaultBranch` from git).
   - **Explicit undecided defaults** (`null` or `"unknown"`) for anything that requires a human
     decision and has not been confirmed yet. Never invent answers.
   Save these backfilled defaults as part of that command's normal commit. Read-only commands (such as
   the `tailor` entry point) do not write files or create commits.
2. **Never dump unrequested project files**: user-facing documents outside `.tailor/` (such as a
   repository protection guide or open-source community files) are created or updated only after the
   user confirms the related decision.
3. **Ask only when pertinent**: never interrupt an unrelated command with a questionnaire about
   undecided defaults. Ask about an undecided setting — one question at a time, adapted to `profile`,
   and phrased in outcomes rather than filenames — only when the current command depends on that
   decision:
   - `tailor-save-mode`: when repository visibility, collaboration, or protection policy is still
     undecided.
   - `tailor-add-feature` or `tailor-change-feature`: when the change introduces or modifies delivery,
     code hosting, CI, or open-source distribution and related repository settings are still undecided;
     or when refreshing `README.md` and `readmeAudience` is `"unknown"` and cannot be derived clearly
     from `.tailor/project.md`.
   - `tailor-adopt-project`: during adoption confirmation.
   - Future additive settings follow the same rule: ask only in the commands whose decisions or outputs
     depend on them.
4. **Persist confirmed answers**: once confirmed, replace the undecided default in `.tailor/` so Tailor
   does not ask again.
5. **Lightweight awareness**: the `tailor` entry point may show one short, non-blocking sentence in
   plain words when newer project settings remain undecided, without naming internal files.
