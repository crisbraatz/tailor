# AI tool compatibility matrix and audit

Last reviewed: **2026-12-14**.

Tailor ships dedicated adapters in [`adapters/`](../adapters/) and also links every command skill into the
universal Agent Skills directory (`~/.agents/skills/`) alongside `AGENTS.md` in every project, so tools
that implement those open standards work with minimal or zero bespoke code.

## Verification labels

Tailor distinguishes verification status explicitly across `README.md`, `adapters/*/adapter.json`, and
`CONTRIBUTING.md`:

- **`maintainer-verified`**: installed and tested live by the Tailor maintainer (skill discovery, project
  bridge loading, delegation/subagents, and model/effort behavior).
- **`documentation-verified` (experimental)**: adapter paths, Markdown/frontmatter formats, and model
  controls audited from the provider's official documentation, validated statically and in unit tests,
  but **not yet tested live** by the maintainer.
- **Standard-compatible (`~/.agents/skills/` + `AGENTS.md`)**: works through Tailor's always-linked
  universal `~/.agents/skills/` folder and project `AGENTS.md` without a bespoke adapter; runs the
  two-tier discipline in the active session unless the user configures tool-native delegation.

## Compatibility rubric

Every AI coding tool is evaluated against five requirements from Tailor's adapter contract
([core/tiers.md](../core/tiers.md), [models.json](../models.json), [templates/bridges/](../templates/bridges/)):

1. **Detection (`detect`)**: deterministic local paths on macOS, Linux, and Windows that identify an
   existing installation without false positives on sibling tools (for example distinguishing Antigravity
   CLI's `~/.gemini/antigravity-cli` from Gemini CLI's `~/.gemini/settings.json`).
2. **Skill discovery (`skillsDirs`)**: global and project-level discovery of `SKILL.md` directories
   (native `~/.agents/skills/` support and/or tool-specific skills directory).
3. **Project instruction bridge (`projectInstructionsFile`)**: automatic loading of `AGENTS.md` (or a
   tool-specific bridge written from `templates/bridges/`).
4. **Subagents and two-tier model controls**: custom subagents/modes and per-agent model/effort controls
   aligned with Tailor's two tiers (`plan` and `execute`) while avoiding ultra-extreme burn-rate models
   (`astra`, `fable`, `carbon`).
5. **Cross-tool checkpoint resume**: reading and updating `.tailor/session/checkpoint.json` cleanly so
   sessions interrupted in one tool can resume in another ([core/resume.md](../core/resume.md)).

## Support matrix

### Maintainer-verified adapters (tested live)

| Tool | Adapter | Global skills | Project bridge | Subagents & two tiers | Notes |
|---|---|---|---|---|---|
| **Claude Code** | [claude-code](claude-code/adapter.json) | `~/.claude/skills/` | `CLAUDE.md` | `~/.claude/agents/` (`opus` / `sonnet`, `effort: max`), auto `model: opus` on heavy skills | Tested live on Claude Code CLI. |
| **Codex** | [codex](codex/adapter.json) | `~/.agents/skills/` | `AGENTS.md` | `spawn_agent` (`sol` / `terra`, `ultra` CLI / `max` API) | Tested live on Codex CLI `0.172.0`. |
| **Antigravity CLI** | [antigravity](antigravity/adapter.json) | `~/.gemini/config/skills/` (and `~/.agents/skills/`) | `AGENTS.md` | `invoke_subagent` (`pro` / `flash`) | Tested live on Antigravity CLI `1.5.26`. |
| **GitHub Copilot CLI** | [copilot-cli](copilot-cli/adapter.json) | `~/.copilot/skills/` | `.github/copilot-instructions.md` | `~/.copilot/agents/*.agent.md` (inherits session model safely by default) | Tested live on Copilot CLI `1.0.117`. |
| **GitHub Copilot in VS Code** | [copilot-vscode](copilot-vscode/adapter.json) | `~/.copilot/skills/` | `.github/copilot-instructions.md` | `~/.copilot/agents/*.agent.md` (shared with Copilot CLI) | Tested live in VS Code. |
| **OpenCode** | [opencode](opencode/adapter.json) | `~/.config/opencode/skills/` & `~/.agents/skills/` | `AGENTS.md` | `~/.config/opencode/agents/*.md` (`mode: subagent`; inherits active provider/model safely) | Verified live on OpenCode `v2.4.6` (`opencode debug paths`, `opencode debug config`, `opencode debug agents --standalone`). |

### Experimental adapters (`documentation-verified`, untested live)

| Tool | Adapter | Documented paths (macOS / Linux / Windows) | Format & model controls | Known gaps | Official reference |
|---|---|---|---|---|---|
| **Cursor** | [cursor](cursor/adapter.json) | Detect `~/.cursor` (`%USERPROFILE%\.cursor`); skills `~/.cursor/skills/` & `~/.agents/skills/`; agents `~/.cursor/agents/` | `SKILL.md` YAML frontmatter; agents `.md` with `name`, `description`, `model: inherit \| auto \| <id>`, `readonly` | Multi-provider account entitlements vary, so Tailor ships `model: inherit` safely by default; live Windows/macOS path behavior needs contributor verification. | [Cursor Docs — Skills & Subagents](https://cursor.com/docs) (reviewed 2026-12-14) |
| **Gemini CLI** | [gemini-cli](gemini-cli/adapter.json) | Detect `~/.gemini/settings.json` or `~/.gemini/oauth_creds.json`; skills `~/.gemini/skills/` & `~/.agents/skills/` | `SKILL.md` YAML frontmatter; reads `AGENTS.md` and `GEMINI.md`; experimental `~/.gemini/agents/*.md` | Shares `~/.gemini/` with Antigravity CLI, so detection checks `settings.json`/`oauth_creds.json`; custom subagent linking is deferred until live-verified. | [Gemini CLI Docs](https://geminicli.com/docs/) (reviewed 2026-12-14) |

### Standard-compatible tools (`~/.agents/skills/` + `AGENTS.md`, no bespoke adapter needed)

Tailor always links its command skills into `~/.agents/skills/` and writes `AGENTS.md` in every project,
enabling these tools with zero extra adapter maintenance:

| Tool | Classification | Documented paths | Bridge & subagent notes | Official reference |
|---|---|---|---|---|
| **Windsurf** | Standard-compatible | `~/.codeium/windsurf/skills/` and `~/.agents/skills/`; workflows in `~/.codeium/windsurf/global_workflows/` | Native `AGENTS.md` support (root + scoped subdirectories). Workflows are manual slash commands without per-file subagent model routing; Tailor runs cleanly in single-session fallback. | [Windsurf Docs](https://docs.windsurf.com/) (reviewed 2026-12-14) |
| **Cline** | Standard-compatible | `~/.cline/skills/` and `~/.agents/skills/` | Native `AGENTS.md` + `.clinerules`. Built-in Plan/Act modes align well with Tailor's two tiers; read-focused subagents exist, though multi-provider model selection stays user-configured. | [Cline Docs](https://docs.cline.bot/) (reviewed 2026-12-14) |
| **Roo Code** | Standard-compatible | `~/.roo/skills/` | Supports `AGENTS.md` / `.roorules`. Custom Modes use tool-specific YAML/JSON schemas rather than plain agent Markdown files. | [Roo Code Docs](https://docs.roocode.com/) (reviewed 2026-12-14) |
| **Kiro** *(screen)* | Standard-compatible | `~/.kiro/skills/` (`agentskills.io` `SKILL.md`) | Native `AGENTS.md` + `.kiro/steering/`; supports built-in and custom subagents. | [Kiro Docs](https://kiro.dev/docs/) (reviewed 2026-12-14) |
| **JetBrains Junie** *(screen)* | Standard-compatible | `~/.junie/skills/` (and `~/.agents/skills/` via config) | Native `AGENTS.md` + `.junie/guidelines.md`; custom subagents configured via JSON (`config.json`). | [JetBrains Junie Docs](https://www.jetbrains.com/help/junie/) (reviewed 2026-12-14) |

### Cross-tool checkpoint resume

All tools above read and write plain JSON/Markdown files in `.tailor/session/` (`checkpoint.json`,
`interview.md`, `plan.md`), so resuming an interrupted command across any pair of maintainer-verified,
experimental, or standard-compatible tools follows [core/resume.md](../core/resume.md) without
provider-specific state formats.

## Promoting an adapter to `maintainer-verified`

If you hold an account on Cursor, Gemini CLI, Windsurf, Cline, Roo Code, Kiro, or JetBrains Junie and
want to verify live support, follow the short checklist in
[CONTRIBUTING.md#verifying-an-ai-tool-adapter](../CONTRIBUTING.md#verifying-an-ai-tool-adapter) and
open a pull request with your results.
