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
| 1 | Initial format ([state.md](state.md)). |

Each future migration adds a row here and a section describing the exact file changes.
