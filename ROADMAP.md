# Tailor roadmap

This is the implementation backlog for the Tailor tool on `main`. Each checkbox can become a separate pull request. Create issues where discussion or ownership warrants one and link them here as they are opened. The promotional site follows its own backlog on `gh-pages`.

Baseline reviewed on December 9, 2026: Tailor 1.1.0 at `bedd0ba`. The priorities below favor a working first project, fewer avoidable interruptions, and maintainable changes across the supported tools.

| Order | Work | Dependency |
| --- | --- | --- |
| 20 | [Preferences management command](#20-preferences-management-command) | Builds on `$TAILOR_HOME/preferences.json`, `$TAILOR_HOME/mcp-state.json`, and project `.tailor/state.json`. |

## 20. Preferences management command

Machine-level preferences (`profile` and `skillCatalog` in `$TAILOR_HOME/preferences.json`, plus optional MCP status in `$TAILOR_HOME/mcp-state.json`) and project-level preferences (such as `saveMode`, `readmeAudience`, and repository protection policy in `.tailor/state.json`) can evolve over time — for example, a layperson who grows into a professional user months later or wants to toggle the local skill catalog. Provide a simple, discoverable way to inspect and update preferences without editing JSON files manually. [Interventions and preferences](core/interventions.md) · [MCP integrations](core/mcp.md) · [Project state](core/state.md)

- [ ] Design and implement a user-facing way to view and update machine-level preferences (`profile`, `skillCatalog`, and a summary/shortcut for optional MCPs) and inspect/jump to project-level preferences (`saveMode`, `readmeAudience`, repository policy) — deciding cleanly between an AI command (`tailor-preferences`), a CLI subcommand (`tailor preferences`), or both.
- [ ] Ensure changing `profile` or `skillCatalog` updates `$TAILOR_HOME/preferences.json` atomically without touching unrelated state or projects, takes effect immediately on the next command across all projects, and keeps conversation language strictly auto-detected (never persisted).
- [ ] Add static validation and automated POSIX/PowerShell tests verifying display, updates, invalid-value rejection, and safe preservation across Tailor automatic updates.
