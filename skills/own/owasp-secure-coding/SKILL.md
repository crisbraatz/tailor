---
name: owasp-secure-coding
description: Secure coding guidance aligned with OWASP (ASVS 5.0, Cheat Sheet Series, API Security Top 10, MASVS v2.1), runtime boundary controls (LLM output, SSRF/DNS rebinding, derived paths), lightweight threat modeling, and personal data minimization. Use when designing or reviewing any feature that handles input, authentication, authorization, money, personal data, files, external calls, AI output, APIs, or mobile storage.
license: MIT
---

# Secure coding (OWASP-aligned)

Original guidance written for Tailor. It follows the structure of OWASP projects and links to them; it
does not reproduce their text (OWASP documents are CC BY-SA 4.0 — read them at the links).

Apply only the sections for the platforms and boundaries the project declares in `.tailor/state.json` →
`platforms` and the feature under review.

| Section | Applies to | File |
|---|---|---|
| Core controls (ASVS 5.0 areas) | every project | [core.md](references/core.md) |
| Runtime boundaries (LLM output, SSRF/DNS rebinding, derived paths) | external calls, AI/LLM integration, file/resource mutations | [runtime-boundaries.md](references/runtime-boundaries.md) |
| API risks (API Security Top 10, 2023) | `api` | [api.md](references/api.md) |
| Mobile (MASVS v2.1) | `mobile` | [mobile.md](references/mobile.md) |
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

## References

- [OWASP Application Security Verification Standard (ASVS)](https://owasp.org/www-project-application-security-verification-standard/) — Version: 5.0.0 — Verified: 2026-12-14
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) — Version: living series — Verified: 2026-12-14
- [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) — Edition: 2023 — Verified: 2026-12-14
- [OWASP MASVS & MASTG](https://mas.owasp.org/MASVS/) — Version: 2.1 — Verified: 2026-12-14
- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) — Edition: 2025 — Verified: 2026-12-14
