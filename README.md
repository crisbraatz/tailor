<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/tailor-logo-dark.svg">
  <img src="brand/tailor-logo-light.svg" alt="Tailor" width="360">
</picture>

### Turn an idea into real software — just by talking to the AI you already use.

A team of AI agents that interviews you, decides with you, and then builds software made to measure:
**secure, maintainable and ready to grow**. No technical background required.

[![CI](https://github.com/crisbraatz/tailor/actions/workflows/ci.yml/badge.svg)](https://github.com/crisbraatz/tailor/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/crisbraatz/tailor?color=d83c26)](https://github.com/crisbraatz/tailor/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-d83c26.svg)](LICENSE)
[![Open source](https://img.shields.io/badge/open%20source-%E2%9D%A4-1b1c19.svg)](https://github.com/crisbraatz/tailor)
[![No telemetry](https://img.shields.io/badge/telemetry-none-2ea44f.svg)](#-your-code-stays-yours)
[![Platforms](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555.svg)](#-get-started-in-two-minutes)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-d83c26.svg)](CONTRIBUTING.md)

[Why Tailor](#%EF%B8%8F-why-tailor) ·
[What you get](#-what-you-get) ·
[Get started](#-get-started-in-two-minutes) ·
[Supported AI tools](#-works-with-the-ai-you-already-have) ·
[Technical details](#%EF%B8%8F-under-the-hood)

</div>

---

## ✂️ Why Tailor

AI coding tools are powerful, but on their own they guess. They skip questions, pick outdated
technologies, write code nobody can maintain, and forget everything between sessions.

**Tailor gives them a method.** It plugs into the AI tool you already use and makes it work like a
careful software team:

1. 🗣️ **It interviews you** — one simple question at a time, always with a recommendation, in your language.
2. 🤝 **It decides with you** — every technology and every important choice is explained and approved by you.
3. 🧵 **The team gets to work** — a senior model plans and reviews, faster models build and check, on their own.
4. ✅ **It checks everything** — tests, security, accessibility and readability, before anything is saved.
5. 🧠 **It remembers** — your project keeps its own memory, so the next change starts where the last one ended.

## ✨ What you get

| | |
|---|---|
| 🛡️ **Secure by default** | Security reviews, dependency and secret scanners, and no passwords ever typed or stored by the AI. |
| 🎨 **Design made for you** | Bring your brand or let Tailor create the name, logo and icon. Screens start from references you choose, are checked against generic "AI look" defaults and, if you want, wait for your approval before anything is saved. |
| 🧹 **Code people can maintain** | One clear style per project, enforced automatically, following each technology owner's official guidance. |
| 📈 **Ready to grow** | Architecture chosen for your expected number of users — not more, not less. |
| 🔁 **Stable technologies** | Long-term support versions only. No betas, no experiments in your product. |
| 🚢 **A path to production** | A deploy pipeline and a step-by-step guide for where your product will run. |
| ⏸️ **Pause and resume** | Hit a usage limit? Continue in another AI tool on the same computer, right where it stopped. |
| 🌍 **Speaks your language** | Talks to you in the language you write in; keeps the code and docs in English. |

## 👥 Who it's for

- 💡 **People with an idea and no technical background** — founders, small businesses, makers. You describe
  the business; Tailor explains every choice in plain words.
- 🧑‍💻 **Professionals** — get precise trade-offs, versions and alternatives, and let the team do the heavy
  lifting with the quality gates you would set up yourself.

Tailor asks which one you are at the start and adapts the whole conversation to it.

## 🗣️ What it feels like

> **You:** I want an app for my bakery so customers can order cakes for pickup.
>
> **Tailor:** Great! To size the solution right: about how many orders do you expect per day in the
> first year?
> - **Up to 50** *(recommended for a single bakery)* — a simple, low-cost setup.
> - **50 to 500** — a bit more structure from day one.
> - **More than 500** — built to scale across several stores.

One question, a recommendation, the consequence of each choice. When Tailor has what it needs, it stops
asking and starts building.

## 🚀 Get started in two minutes

**1. Install** — one command. The only requirement is **git**; the installer checks it for you.

**🍎 macOS · 🐧 Linux**

```sh
curl -fsSL https://raw.githubusercontent.com/crisbraatz/tailor/main/install.sh | sh
```

**🪟 Windows (PowerShell)**

```powershell
irm https://raw.githubusercontent.com/crisbraatz/tailor/main/install.ps1 | iex
```

**2. Open your AI tool** in an empty project folder.

**3. Type `tailor`** (`/tailor` in Claude Code, `$tailor` in Codex, or ask the agent to "use the Tailor
skill"). It looks at the folder and tells you the next step.

## 🧰 Works with the AI you already have

### Verified by the maintainer

| AI tool | |
|---|---|
| Claude Code (CLI, desktop app and IDE extensions) | ✅ |
| Codex (CLI, desktop app and IDE extensions) | ✅ |
| Antigravity CLI | ✅ |
| GitHub Copilot CLI | ✅ |
| GitHub Copilot in VS Code | ✅ |
| OpenCode | ✅ |

### Experimental & standard-compatible tools

Tailor also ships experimental (`documentation-verified`, untested live) adapters for **Cursor** and
**Gemini CLI**, and always links its commands into `~/.agents/skills/` alongside `AGENTS.md` in every
project — enabling **Windsurf**, **Cline**, **Roo Code**, **Kiro**, **JetBrains Junie**, and other
Agent Skills–compatible tools. See [adapters/COMPATIBILITY.md](adapters/COMPATIBILITY.md) for the full
audit and how to report live test results.

The installer finds every supported tool on your computer and connects Tailor to all of them.

## 💸 Free and open source

Tailor is free and [MIT licensed](LICENSE). You only pay for the AI tool you already use — and Tailor
helps you spend less of it by giving the routine work to cheaper, faster models.

## 🔒 Your code stays yours

- 🚫 **No telemetry.** Tailor collects nothing and sends nothing anywhere.
- 🔍 **Auditable CI releases.** Releases are published by GitHub Actions from verified commits on `main`
  with `SHA256SUMS` checksums for the installers.
- 🙋 **You stay in control.** Nothing that needs administrator rights runs without your explicit approval,
  and Tailor never creates accounts, handles credentials or deploys on its own.

---

<br>

## 🛠️ Under the hood

Everything below is for developers and for anyone curious about how Tailor works.

### 📋 Commands in your AI tool

| Command | What it does |
|---|---|
| `tailor` | Looks at the project and tells you the next step. Start here. |
| `tailor-new-project` | Starts a project from an empty branch: business, technologies, architecture, delivery, scaffold. |
| `tailor-adopt-project` | Brings an existing project under Tailor: maps it, confirms with you, creates the project memory. |
| `tailor-add-feature` | Adds something new. |
| `tailor-change-feature` | Changes or fixes something that exists. |
| `tailor-remove-feature` | Removes something, after showing you the impact. |
| `tailor-resume-session` | Continues where it stopped — even in another AI tool, for example after a usage limit. |
| `tailor-update-stack` | Shows available technology updates and their impact, upgrades what you approve, runs every test. |
| `tailor-update-skills` | Refreshes the project's technology and style guidance from its official sources. |
| `tailor-save-mode` | Switches between saving directly to the default branch (default) and one branch per change. |

### 💻 Commands in the terminal

| Command | What it does |
|---|---|
| `tailor install` | Links Tailor into every supported AI tool found on this computer (with optional `--with-mcp <name>`). |
| `tailor mcp <list\|enable\|disable>` | Lists or toggles optional MCP integrations (such as `chrome-devtools`; default install stays MCP-free). |
| `tailor uninstall` | Removes Tailor from this computer (including Tailor-managed MCP entries). Your projects are never touched. |
| `tailor version` | Shows the installed version; `--report` prints details to paste into an issue. |

### Automatic updates

Release installations automatically check for a newer stable version when you run a terminal or AI
command. A check runs at most once every 24 hours during normal use. An offline or failed check leaves
the current installation available. Working copies skip automatic checks.

After an interactive terminal update, Tailor asks you to open a new terminal. Inside an AI tool, Tailor
reloads the command from a single version and continues in the same conversation. A project with a
checkpoint can continue with the version it started on.

### ⚙️ How it works

- **Plan big, execute small** — two model tiers (`plan` for interviews, architecture, planning and final
  review; `execute` for bounded implementation, tests, research and checks) at the highest usable effort,
  preferring family aliases and avoiding ultra-extreme burn-rate models ([core/tiers.md](core/tiers.md),
  [models.json](models.json)).
- **Open-source project setup and audience-first READMEs**. Tailor writes and refreshes `README.md` for
  its actual reader (with honest current availability, verified examples, and open-source badges in a
  fixed order omitting unavailable ones; [core/project-readme.md](core/project-readme.md)), and offers
  missing community files during project setup or adoption ([core/open-source.md](core/open-source.md)).
- **Three skill levels** — global skills shipped with Tailor; project skills for your technologies and code
  style, taken from each technology's owner or generated from its latest official docs (with vetted,
  open-license technology skills reused locally across projects via `~/.tailor/skill-catalog/`); and
  business skills written from your interview.
- **Quality gates & first-run CI** — formatter, clean locked install, build and analyzers with warnings as
  errors, tests (using empty-suite mode or a scaffold smoke test before the first feature), a readability
  review against the project's exemplar, security and accessibility reviews, OSV-Scanner and gitleaks,
  and credential-free CI workflows pinned by commit SHA or container digest separated from deploy jobs
  ([core/ci.md](core/ci.md)).
- **Brand and design** — your brand or one Tailor creates for you, references from you (link or attachment), a design plan checked against generic
  defaults before any code, a visual review of screenshots at every breakpoint, and optional approval of
  the screens before saving ([core/design.md](core/design.md)).
- **Two attempts, then ask** — any failure gets at most two attempts before Tailor stops and explains.
- **Memory** — `.tailor/` in your repository keeps what the project is and has delivered. An interrupted
  command is checkpointed after every answer and every task, so it can be resumed in another tool.
- **Git only** — Tailor commits with Conventional Commits and pushes with plain git, recommends
  provider-specific repository protections with a setup and verification guide, and defaults to direct
  saves on the default branch while recommending a branch workflow when repository policy calls for it.
  It never calls the APIs of GitHub, GitLab or any other host.

The full protocol every command follows is in [core/README.md](core/README.md).

### 🌐 Installation details

- Requirements: **git**. The installer asks before installing or updating it. Node.js LTS is only checked
  if you opt into a Node-based MCP server (such as `tailor mcp enable chrome-devtools`; [core/mcp.md](core/mcp.md)).
- Behind a corporate proxy, set `HTTPS_PROXY` (and `NO_PROXY` if needed) before running the installer.
- Tailor lives in `~/.tailor` (`%USERPROFILE%\.tailor` on Windows) and links its skills into each AI
  tool's global skills folder. The command-line tool only talks to this repository, and to your package
  manager to install git when you approve it. See [SECURITY.md](SECURITY.md).

### 📦 Third-party skills

Tailor ships skills from [Addy Osmani](https://github.com/addyosmani/agent-skills) and
[web-quality-skills](https://github.com/addyosmani/web-quality-skills) (MIT),
[Trail of Bits](https://github.com/trailofbits/skills) (CC-BY-SA-4.0),
[Anthropic](https://github.com/anthropics/skills) (`frontend-design`, Apache-2.0),
[Vercel](https://github.com/vercel-labs/agent-skills) (`web-design-guidelines`, MIT),
[Emil Kowalski](https://github.com/emilkowalski/skills) (MIT) and a pinned offline selection from
[Google Chrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (Apache-2.0),
unmodified and pinned to exact commits.
Their licenses are in each folder under `skills/vendor/`.

### 🤝 Contributing

Contributions are welcome — new AI tool adapters, fixes and docs. Start with
[CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). For help with Tailor, see the
[support guide](SUPPORT.md). Report vulnerabilities through the [security policy](SECURITY.md).

### 📄 License

[MIT](LICENSE), except the vendored skills, which keep their own licenses.

<div align="center">
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/tailor-icon-dark.svg">
  <img src="brand/tailor-icon-light.svg" alt="" width="48">
</picture>
<br>
<sub>Made to measure by a team of agents. ✂️</sub>
</div>
