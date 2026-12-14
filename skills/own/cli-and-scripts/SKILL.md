---
name: cli-and-scripts
description: Technology-agnostic guidelines for designing, implementing, and reviewing command-line tools and automation scripts. Covers exit codes, stdout vs stderr separation, flags, help output, machine-readable modes, idempotency, dry-run safety, and cross-platform argument handling. Use when planning, building, or reviewing any CLI, shell script, or automation tool.
license: MIT
---

# Command-line interfaces and scripts

Original guidance written for Tailor, grounded in [Command Line Interface Guidelines (clig.dev)](https://clig.dev/)
and POSIX/Windows shell conventions. It applies to any language (shell, Python, Go, Rust, Node.js, .NET,
Java). Language idioms and parser libraries come from the project's level 2 skills.

## Core principles

1. **Human-first by default, machine-ready on request.** Default output is concise and readable for a
   person. Provide a stable machine-readable mode (such as `--json` or `--plain`) when the command is
   meant to be piped or automated.
2. **Separate data from diagnostics.** Write primary command output to `stdout`. Write errors, warnings,
   progress, and hints to `stderr`.
3. **Meaningful exit codes.** Return `0` on success and non-zero on failure. Keep exit codes consistent
   and documented (for example `1` for runtime error, `2` for invalid usage/flags). Never swallow failures.
4. **Never hang on prompts in non-interactive runs.** Detect whether `stdin`/`stdout` is a TTY. In
   non-interactive environments (CI, pipes, agents), never wait for interactive prompts — accept explicit
   flags (such as `--yes`, `--non-interactive`, or file inputs) or fail fast with a clear message.
5. **Respect terminal conventions.** Support `-h`/`--help` and `--version`, disable ANSI colors when
   `NO_COLOR` is set or `stdout` is not a TTY, and never open a pager when piped.

## Safety and reliability

- **Safe by default, reversible when possible.** Provide `--dry-run` (or preview output) for destructive
  or bulk mutations. Require an explicit confirmation flag before irreversible actions.
- **Idempotency.** Re-running an install, sync, or setup command should reach the same clean state without
  duplicating entries or breaking existing user files.
- **Safe path and argument handling.** Always quote variables and paths (spaces, special characters,
  newlines); pass `--` before positional paths in shell wrappers so filenames starting with `-` cannot be
  parsed as flags. Avoid `eval` and shell string concatenation for subprocess execution.
- **Never leak secrets via CLI flags.** Avoid passing passwords or tokens as command-line arguments (they
  appear in process lists and shell history). Prefer environment variables, credential stores, or `stdin`
  files.
- **Clean up on exit.** Remove temporary files on `EXIT`/interrupt signals and honor `Ctrl-C` (`SIGINT`)
  promptly.

## Error messages

Every actionable error states:
1. **What failed** (concrete subject, not a raw stack trace for expected user errors).
2. **Why** (missing file, invalid flag, permission denied, network unreachable).
3. **What to do next** (exact flag, command, or prerequisite to fix it).

## Review checklist

- `-h`/`--help` documents usage, flags, examples, and exit codes.
- `stdout` contains only command output; diagnostics and errors go to `stderr`.
- Non-interactive runs never block on prompts or pagers; `NO_COLOR` is respected.
- Destructive operations support preview/confirmation and validate derived paths before acting.
- Arguments and paths with spaces or leading dashes are handled safely without shell injection.
- Scripts run cleanly on every target OS declared in `.tailor/state.json`.

## References

- [Command Line Interface Guidelines (clig.dev)](https://clig.dev/) — Version: living guidelines — Verified: 2026-12-14
- [NO_COLOR informal standard](https://no-color.org/) — Version: 1.0 — Verified: 2026-12-14
- [POSIX Utility Conventions (IEEE Std 1003.1)](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html) — Edition: 2024 — Verified: 2026-12-14
