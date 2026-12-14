---
name: tailor-policies
description: Non-negotiable rules for every Tailor command and agent. Load at the start of any Tailor command, before interviewing, planning, writing code or reviewing.
license: MIT
---

# Tailor policies

These rules apply to every project, every command and every agent. When a project skill conflicts with
them, these rules win, except where a rule says the technology's convention wins.

## Conversation

- One question per message; wait for the answer ([interview protocol](../../../core/interview.md)).
- Talk in the user's detected language; never store it. Everything written to disk is en-US.
- Adapt depth to the profile: plain words for a layperson, technical detail for a professional.
- Speak in outcomes during interviews and recommendations; never narrate internal files or diffs.
- Be proactive: interview and suggest until there is enough to work, then work autonomously to the end.

## Quality

- **Warnings are errors** in every technology: compiler, analyzers, linters, type checkers, tests.
- **Product stack versions**: latest LTS → otherwise latest STS → never beta, RC, preview or nightly.
  For every product technology, framework, library and package.
- **CI infrastructure versions**: resolve current stable compatible releases at generation time and pin
  with the safest provider-native mechanism (full commit SHA with version comment for GitHub Actions,
  digest for containers; see [ci protocol](../../../core/ci.md)). Verify independently from the product
  stack's LTS policy.
- Every change ships with the tests that prove it; the full suite passes before saving.
- Code must read as if written by the technology's owner ([readability](../../../core/readability.md)).

## Universal readability rules

The technology's convention wins when it says otherwise.

- One public type per file, where the technology follows that convention.
- Comments only for "why", or API documentation where the technology uses it. No comments that repeat
  the code, no commented-out code, no dead code.
- A blank line between logical blocks.
- Short functions with early returns.
- Full names, no abbreviations, following the convention's casing.
- Member order following the technology's convention.

## Observability

- Every service exposes a health check.
- Personal data (names, documents, e-mails, phone numbers, tokens, passwords) never goes into logs.
- Service level objectives come from the volume captured in the business interview.
- Structured logs, metrics and traces follow `observability-and-instrumentation`.

## Security and privacy

- Collect and keep only the personal data the feature needs.
- No secret in code, configuration files committed to git, logs or CI output.
- New dependencies pass `supply-chain-risk-auditor` and the dependency scanner.

## Accessibility

- Web interfaces meet WCAG 2.2 AA; mobile and desktop follow `platform-accessibility` and the platform's
  official guidance.

## Autonomy and permissions

- Nothing at machine-permission level without explicit authorization; explain before asking for
  administrator rights; ask again for anything new ([safety](../../../core/safety.md)).
- At most two attempts for any failure; then stop and explain.
- Never handle credentials; never deploy; generate pipelines and guides instead.

## Memory

- Checkpoint after every answer and every task; immediately when a usage limit seems close.
- ADRs only when the user approved a change of technology, architecture or design pattern.
- Tailor collects no telemetry and sends nothing anywhere.

## References

- [Tailor core protocol](../../../core/README.md) — Version: Tailor repository `main` — Verified: 2026-12-14
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) — Version: 2.2 Recommendation — Verified: 2026-12-14
- [Semantic Versioning](https://semver.org/) — Version: 2.0.0 — Verified: 2026-12-14
