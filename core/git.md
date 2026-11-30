# Git

Tailor never integrates with hosting APIs (GitHub, GitLab or others). It only uses git.

## Before the first save

- **Identity**: if `git config user.name` or `user.email` is empty, explain and ask the user for the values
  to set (local to the repository unless they prefer global).
- **Remote**: run `git remote -v`.
  - No remote → warn that nothing will be pushed and the code exists only on this computer; record
    `repository.host = "none"`.
  - Remote found → record the host (`github`, `gitlab`, `other`) to generate the matching CI file.

## Save modes (`state.json` → `saveMode`)

| Mode | At the end of each command |
|---|---|
| `main` (default) | commit on `main`, then push |
| `branch` | create `tailor/<type>/<slug>` from `main`, commit, push the branch; the user opens the merge request |

`<type>`: `project`, `feature`, `change`, `removal`, `skills`, `stack`, `migration`.

## Commits

- Conventional Commits in en-US: `feat: add order tracking`, `fix: ...`, `chore: update project skills`,
  `refactor: ...`, `build: upgrade .NET to 12 LTS`.
- One commit per command, plus a separate commit for a `.tailor/` format migration.
- Never commit `.tailor/session/`, `.tailor/skills/local/` or secrets.
- Never force-push, never rewrite pushed history.
- Push failure (no remote, no permission, offline): two attempts, then explain and leave the commit local.
- Never skip git hooks (`--no-verify`) and never change code just to get a commit through.

## When the AI tool's sandbox blocks the save

Some AI tools run commands in a sandbox: `.git/` may be read-only, or a git hook may fail because the
tools it calls (build, tests, scanners) cannot run there. That is not a code failure, so do not count it
as an attempt and do not retry with code changes.

1. Read the error. Sandbox signs: "read-only file system", "operation not permitted" on `.git/`, a hook
   that cannot find or start a tool that works outside the sandbox.
2. Explain it to the user in plain words: the work is done and checked, only the save is blocked by the
   tool's protection.
3. Give the exact command (or commands, one per line) to run in their own terminal, from the project
   folder: the `git commit` with the prepared message and, if applicable, `git push`.
4. Ask the user to say when it ran. Then confirm with `git log -1` and `git status` before deleting
   `.tailor/session/` and finishing.
