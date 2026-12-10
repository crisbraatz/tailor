# Security

## Supported versions

Only the latest release receives security fixes. Release installations apply signed updates automatically.

| Version | Supported |
|---|---|
| 1.x (latest) | ✅ |

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's
[private vulnerability reporting](https://github.com/crisbraatz/tailor/security/advisories/new).
Do not open a public issue.

## What Tailor does on your computer

- **Network**: the command-line tool only uses `git` to reach this repository (install, update, version
  check) and to read the latest official git version. With your approval, it runs your system's package
  manager to install or update git. Nothing else.
- **Telemetry**: none. Tailor never sends usage data, reports or errors anywhere. `tailor version --report`
  prints details locally for you to copy into an issue if you choose.
- **Files**: everything lives in `~/.tailor` (Windows: `%USERPROFILE%\.tailor`), plus links named
  `tailor*` in your AI tools' skill and agent folders and one PATH entry. `tailor uninstall` removes all
  of it. Folders Tailor did not create are never replaced or removed.
- **Releases**: Tailor verifies release tags against `trust/allowed_signers`; the installers carry the
  same key. Automatic updates are opt-in and only install newer signed releases. The CLI keeps the
  previous installation until it successfully refreshes the links to the new release.
- **Your projects**: AI commands never ask for, type or store passwords, keys or tokens, never deploy, and
  ask before anything that needs administrator rights.
