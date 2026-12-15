---
name: tailor-website
description: Apply the Tailor website purpose, audience, terminology, and product content rules.
---

# Official Tailor website

The Tailor website introduces the open-source tool and guides technical and nontechnical visitors from discovery to installation and first use. A separate Docs page in each locale provides the full Tailor 2.0.0 technical reference for commands, two-tier orchestration, skills, budgets, security gates, and contribution.

## Rules

- Treat the README and CHANGELOG on the repository's `main` branch as the canonical source for product claims, supported tools, and installation instructions. Use the Tailor brand assets from `main`.
- Keep Home promotional copy evergreen (no version numbers on Home); display a single understated `v2.0.0` reference badge in Docs without a version-switcher dropdown.
- Publish equivalent content in English, Brazilian Portuguese, and Spanish. The root entry route (`/tailor/`) renders a dark-default splash with only the Tailor logo and stitched spinner while resolving browser or saved locale preferences (English fallback), exposing direct locale links only inside `<noscript>`. Emit unified OpenGraph, Twitter, canonical, and `hreflang` metadata on all routes including `/tailor/`.
- Provide light and dark themes on localized routes. Preserve the Paper/Ink/Vermilion/Coral palette and Georgia / system sans / monospace typography with circular stitched tailoring motifs rather than boxy squares.
- Pair the product narrative with a separate interactive demonstration covering all 10 Tailor commands on the Encore Festival project, with distinct speaker styling, interview confirmation before planning, and a verification summary card. Follow the demo with an independent 10-command vertical stitched workflow showing where global, technology and style, and business skills apply. Enforce exclusive expansion on 3D flip cards and FAQ items.
- Include current, WebKit-safe marks for Claude Code, OpenAI Codex, GitHub Copilot, Antigravity CLI, OpenCode, Apple (macOS), Linux, Windows, Git, and GitHub in their relevant contexts.
- Keep the bare `tailor` command visible near installation. Organize Docs from installation through CLI and automatic updates, AI commands, two-tier orchestration and skills, project memory, open-source community files, and contribution, with an active sidebar scroll-spy. Link bundled skills and named third-party tools to their upstream sources.
- Link to the website source and its `.tailor` directory so visitors can inspect a project built with Tailor.

## Glossary and entities

- Visitor: a person discovering Tailor, with or without a technical background.
- First use: the path from learning what Tailor does to installing it and invoking it in a compatible AI tool.
- AI tool: the environment in which a visitor runs Tailor.
- Locale: a language version of the site and its associated routes and content.
- Demonstration: an interaction that illustrates how a Tailor interview, orchestration pipeline, and verification work.
