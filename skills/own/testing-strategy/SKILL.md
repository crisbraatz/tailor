---
name: testing-strategy
description: Pragmatic, technology-agnostic testing strategy for unit, integration, contract, and end-to-end tests without heavyweight ceremony. Covers choosing the right test layer, testing observable behavior over implementation details, avoiding brittle mocks and flaky tests, and verifying acceptance criteria efficiently. Use when planning tests, implementing features, or reviewing test suites.
license: MIT
---

# Testing strategy

Original guidance written for Tailor, grounded in Ham Vocke's
[The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) and the
[Google Testing Blog](https://testing.googleblog.com/). It replaces rigid test-first rituals with focused,
high-signal verification across any stack; test runners and assertion libraries come from the project's
level 2 skills.

## Choosing the right layer

Put each check at the **lowest layer that proves the real risk**:

| Layer | What it verifies | Keep it |
|---|---|---|
| **Unit** | Pure domain logic, calculations, parsers, state transitions, validation rules. | Fast, isolated, deterministic; no network or real clock. |
| **Integration** | Real boundaries: database queries/migrations, HTTP routing/middleware, filesystem/CLI execution, serialization. | Focused on boundary contracts using local fixtures or disposable instances. |
| **Contract** | Compatibility between a producer and consumer (API schemas, events, CLI `--json` output). | Driven by the public schema or wire format so breaking changes fail early. |
| **End-to-end (E2E)** | Critical user journeys across the assembled system (sign-in, checkout, core workflow). | Small, high-value set — never duplicate every edge case at the E2E layer. |

## Core principles

1. **Test behavior, not implementation details.** Assert outputs, persisted state, HTTP/CLI contracts, and
   visible UI behavior — not private helper calls or internal variable names — so refactoring does not
   break healthy tests.
2. **Every acceptance criterion and bug fix gets a test.** Each requirement from the feature spec maps to
   at least one clear test; every bug fix adds a regression test that fails without the fix and passes
   with it.
3. **Prefer real collaborators and fakes over heavy mocking.** Mock only nondeterministic or external
   boundaries (third-party APIs, clocks, randomness, email/payment gateways). Over-mocking proves your
   mocks, not your code.
4. **Test the edges that actually break.** Cover empty inputs, boundary values, unauthorized callers,
   malformed payloads, error paths, and concurrency/idempotency where relevant — not trivial getters or
   framework internals.
5. **Zero tolerance for flaky tests.** Never depend on wall-clock sleeps (`sleep 2`), shared mutable state
   between tests, test execution order, or live internet access. Inject clocks/seeds and isolate temporary
   directories and databases per test.
6. **Keep tests readable as documentation.** Follow Arrange–Act–Assert, use explicit fixture data right
   where the reader can see it, and name tests after the behavior and scenario (`rejects expired token`,
   not `testCase3`).

## Review checklist

- Each acceptance criterion in the feature spec is verified at an appropriate layer.
- Tests verify observable behavior and survive internal refactoring without rewrite.
- External/network calls are isolated; the suite runs reliably offline and in parallel.
- No fixed sleeps, order-dependent tests, or assertions that only mirror mocked stubs.
- Edge cases and failure paths (invalid input, missing auth, downstream error) are covered alongside the
  happy path.

## References

- [Ham Vocke / Martin Fowler — The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) — Version: living article — Verified: 2026-12-14
- [Google Testing Blog — Testing on the Toilet](https://testing.googleblog.com/) — Version: living series — Verified: 2026-12-14
- Tim Ottinger & Brett Schuchert — *F.I.R.S.T. Properties of Unit Tests* (Clean Code, 2008) — Verified: 2026-12-14
