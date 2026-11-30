# `.tailor/` format migrations

`state.json` → `schemaVersion` records the format of a project's `.tailor/` folder.

## On every command start

- `schemaVersion` lower than the installed Tailor's version → show the user what will change, ask for
  approval, apply each migration in order (v1 → v2 → …), commit it separately
  (`chore: migrate .tailor to schema vN`), then continue with the command.
- `schemaVersion` higher than the installed Tailor's version → stop and ask the user to run
  `tailor update` in a terminal.
- Equal → continue.

## Current schema: 1

| Version | Changes |
|---|---|
| 1 | Initial format ([state.md](state.md)). |

Each future migration adds a row here and a section describing the exact file changes.
