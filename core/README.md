# Tailor core protocol

Every Tailor command skill follows this protocol. Read the files below before acting, in this order.

## Paths

- **App**: `~/.tailor/app` (Windows: `%USERPROFILE%\.tailor\app`; if the `TAILOR_HOME` environment
  variable is set, `$TAILOR_HOME/app`). Paths written as `~/.tailor/app/...` in any Tailor file mean this folder.
- **Project state**: `.tailor/` at the root of the user's repository.

## Files

| File | Read it for |
|---|---|
| [policies](../skills/own/tailor-policies/SKILL.md) | Non-negotiable rules. Always loaded. |
| [interview.md](interview.md) | How to ask questions: one at a time, adapted to the user's profile and language. |
| [state.md](state.md) | The `.tailor/` folder: layout, schemas, memory, ADRs. |
| [pipeline.md](pipeline.md) | The six steps every command runs and the quality gates. |
| [tiers.md](tiers.md) | Which AI tool is running, which model runs each role, and how to delegate. |
| [skills.md](skills.md) | The three skill levels, how level 2 skills are found and vetted, and which skill each step loads. |
| [design.md](design.md) | Screens: references, design memory, design plan, visual review and screen approval. |
| [readability.md](readability.md) | How code must look: the exemplar, the style skill format and the readability review. |
| [safety.md](safety.md) | Machine permissions, shell commands, failures, credentials and what Tailor never does. |
| [open-source.md](open-source.md) | Community files for new and adopted open-source projects. |
| [git.md](git.md) | Save modes, remote detection, commits and branches. |
| [resume.md](resume.md) | Checkpoints, the session lock and resuming in another AI tool. |
| [migrations.md](migrations.md) | Converting `.tailor/` written by an older Tailor version. |

## Start of a fresh session

Before starting a Tailor command, run `tailor auto-update check` from the project root if the CLI is
available. Do this once per AI session. An interrupted command with a project lock can be resumed
without checking for updates. If the CLI prints `TAILOR_UPDATE_APPLIED`, tell the user to start a new
AI session so it loads the updated commands and global skills. Stop before starting the project work.
If the CLI is missing or returns a warning, continue with the installed version.

## The team in one paragraph

The current session is the **orchestrator**: it talks to the user, runs the interview and keeps the
checkpoint. A **high-tier** agent turns the interview into a plan and reviews the result; **medium-tier**
workers implement and test one task each; **low-tier** scouts read, search and run mechanical tools.
Agents hand back distilled reports (findings, evidence, uncertainty), never raw context. Split work only
where it pays off: every delegated agent has a fixed setup cost.
