# Tailor core protocol

Every Tailor command skill follows this protocol. Follow [command startup](start.md) first, then read
the command and the files below from the selected directory.

## Paths

- **App**: `~/.tailor/app` (Windows: `%USERPROFILE%\.tailor\app`; if the `TAILOR_HOME` environment
  variable is set, `$TAILOR_HOME/app`). After startup, paths written as `~/.tailor/app/...` in any Tailor
  file mean the directory selected for this command.
- **Project state**: `.tailor/` at the root of the user's repository.

## Files

| File | Read it for |
|---|---|
| [policies](../skills/own/tailor-policies/SKILL.md) | Non-negotiable rules. Always loaded. |
| [interview.md](interview.md) | How to ask questions: one at a time, adapted to the user's profile and language. |
| [interventions.md](interventions.md) | Protected explicit gates, machine preferences (`~/.tailor/preferences.json`), batch review, and recovery format. |
| [state.md](state.md) | The `.tailor/` folder: layout, schemas, memory, ADRs. |
| [pipeline.md](pipeline.md) | The six steps every command runs and the quality gates. |
| [tiers.md](tiers.md) | Which AI tool is running, which model runs each role, and how to delegate. |
| [skills.md](skills.md) | The three skill levels, how level 2 skills are found and vetted, and which skill each step loads. |
| [skill-catalog.md](skill-catalog.md) | Machine-local reusable catalog for vetted level 2 technology skills (`$TAILOR_HOME/skill-catalog/`). |
| [mcp.md](mcp.md) | Optional, opt-in MCP server integrations (`mcp.json`) and safety boundaries. |
| [design.md](design.md) | Screens: references, design memory, design plan, visual review and screen approval. |
| [readability.md](readability.md) | How code must look: the exemplar, the style skill format and the readability review. |
| [safety.md](safety.md) | Machine permissions, shell commands, failures, credentials and what Tailor never does. |
| [open-source.md](open-source.md) | Community files for new and adopted open-source projects. |
| [project-readme.md](project-readme.md) | Audience-first READMEs, lifecycle refreshes, and open-source badge order. |
| [git.md](git.md) | Save modes, remote detection, commits and branches. |
| [ci.md](ci.md) | First-run scaffold parity, CI version/pinning policy, deploy separation and failure diagnosis. |
| [resume.md](resume.md) | Checkpoints, the session lock and resuming in another AI tool. |
| [migrations.md](migrations.md) | Converting `.tailor/` written by an older Tailor version. |

## The team in one paragraph

The current session is the **orchestrator**: it talks to the user, runs the interview, owns approvals,
and keeps the checkpoint. A **`plan`-tier** agent handles architecture trade-offs, planning, readability
review, and final review; **`execute`-tier** workers handle bounded implementation, tests, research,
mechanical checks, and evidence collection. Simple reads or checks can run directly in the orchestrator
session. Agents hand back distilled reports (findings, evidence, uncertainty), never raw context. Split
work only where it pays off: every delegated agent has a fixed setup cost.
