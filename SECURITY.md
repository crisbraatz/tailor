# Security

## Supported versions

Only the latest release receives security fixes. Release installations apply updates automatically.

| Version | Supported |
|---|---|
| 2.x (latest) | Yes |
| < 2.0 | No |

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's
[private vulnerability reporting](https://github.com/crisbraatz/tailor/security/advisories/new).
Do not open a public issue.

## What Tailor does on your computer

- **Network**: the command-line tool only uses `git` to reach this repository (install, update, version
  check) and to read the latest official git version. With your approval, it runs your system's package
  manager to install or update `git` and Node.js LTS. Nothing else.
- **Telemetry**: none. Tailor never sends usage data, reports or errors anywhere. `tailor version --report`
  prints details locally for you to copy into an issue if you choose.
- **Files**: everything lives in `~/.tailor` (Windows: `%USERPROFILE%\.tailor`), plus links named
  `tailor*` in your AI tools' skill and agent folders, optional Tailor-managed MCP server entries when
  explicitly enabled through `tailor-preferences`, and one PATH entry. `tailor uninstall` removes all of
  it without touching user-managed skills, agents, MCP entries, or project repositories. Folders Tailor
  did not create are never replaced or removed.
- **Releases**: GitHub Actions publishes releases from annotated SemVer tags whose commits are verified
  ancestors of protected `main` after CI passes, attaching `SHA256SUMS` for `install.sh` and
  `install.ps1`. Installers and automatic updates fetch release tags over HTTPS, validate release
  completeness before activation, and restore the previous installation if link refresh fails.
- **Your projects**: AI commands never ask for, type or store passwords, keys or tokens, never deploy, and
  ask before anything that needs administrator rights.
