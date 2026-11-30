---
name: owasp-secure-coding
description: Secure coding guidance aligned with OWASP (ASVS, Cheat Sheet Series, API Security Top 10, MASVS), plus lightweight threat modeling and personal data minimization. Use when designing or reviewing any feature that handles input, authentication, authorization, money, personal data, files, external calls, APIs or mobile storage.
license: MIT
---

# Secure coding (OWASP-aligned)

Original guidance written for Tailor. It follows the structure of OWASP projects and links to them; it
does not reproduce their text (OWASP documents are CC BY-SA 4.0 — read them at the links).

Apply only the sections for the platforms the project declares in `.tailor/state.json` → `platforms`.

| Section | Applies to | File |
|---|---|---|
| Core controls (ASVS areas) | every project | [core.md](references/core.md) |
| API risks (API Security Top 10, 2023) | `api` | [api.md](references/api.md) |
| Mobile (MASVS) | `mobile` | [mobile.md](references/mobile.md) |
| Threat modeling (STRIDE) | features touching sensitive data, money or authentication | [threat-modeling.md](references/threat-modeling.md) |
| Personal data | any personal data | [personal-data.md](references/personal-data.md) |

## In the pipeline

- **Interview**: when a feature touches sensitive data, money or authentication, run the threat modeling
  questions with the user (plain words for a layperson) and record threats and mitigations in the feature file.
- **Plan**: each mitigation becomes an acceptance criterion with a test.
- **Review**: walk the relevant checklist for the changed code; report file, line, risk and fix.

## Non-negotiables

- Validate input at trust boundaries with allow-lists; encode output for its context.
- Parameterized queries only; never build queries, commands or paths from raw input.
- Deny by default: every endpoint and action checks authorization on the server.
- Use the framework's vetted security features (authentication, CSRF, password hashing, crypto) instead of
  writing your own.
- Secrets come from the platform's secret store; never from code or committed files.
- Errors shown to users reveal nothing internal; details go to logs without personal data.
