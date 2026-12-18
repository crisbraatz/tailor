# Start a Tailor command

Before acting on a Tailor command, run the internal `tailor __agent-start` preflight from the project
root. Run it once for each user-invoked command, including the entry point and resume. If `tailor` is
missing from PATH, use the installed CLI in `$TAILOR_HOME/app/bin/` (`~/.tailor/app/bin/` by default,
or `%USERPROFILE%\.tailor\app\bin\tailor.ps1` on Windows). Use the host's normal shell permissions.

The CLI returns one line with the directory for this invocation. Read `commands/<name>/SKILL.md` for
the requested command from that directory, even if the host already injected a copy. Use that same
directory for all app-relative reads, including `core/`, `skills/`, `adapters/`, and `templates/`.
Skip the bootstrap when rereading the skill or starting a linked Tailor command within this invocation.
If the CLI reports an incompatible runtime, stop and explain the required versions.
When the preflight is unavailable, use the installed app directory if it can be read and check its
schema before proceeding. If the pinned command or protocol cannot be read, preserve any checkpoint
and explain what the client needs to reload or authorize before continuing.

Use the returned directory throughout the command, including delegation. Read the matching agent
instructions from `templates/agents/` when applicable and give delegates the directory and instructions
for their roles. If the host can only dispatch a cached definition that conflicts with those instructions,
run the role in the current session with the selected protocol.

For every command that changes a project, including preference edits and resumed work,
follow [Git preflight and isolated saves](git.md#preflight-and-isolated-saves) before the first
project edit and again at save. This applies to every command-specific commit instruction.
Queries and machine-only preferences do not create project changes.

When creating `.tailor/session/lock.json`, also write its selected snapshot version (the `vX.Y.Z` from
the `snapshots/vX.Y.Z` path) as a single line to `.tailor/session/app-version`. Skip this file for a
working copy. Existing checkpoints can be resumed without a pin. The preflight reuses a pinned snapshot
when available. Discarding or finishing a session removes the pin with the rest of `.tailor/session/`.
