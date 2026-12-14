---
name: resilience-and-integrations
description: Technology-agnostic guidance for resilient external integrations, network calls, background jobs, and webhooks. Covers explicit timeouts, retries with exponential backoff and jitter, idempotency keys, circuit breakers, rate-limit handling, webhook verification, and graceful client reconnection. Use when planning, building, or reviewing any external API call, queue worker, webhook, or network-dependent client.
license: MIT
---

# Resilience and external integrations

Original guidance written for Tailor, grounded in Michael Nygard's stability patterns,
[Martin Fowler's CircuitBreaker](https://martinfowler.com/bliki/CircuitBreaker.html), the
[AWS Builders' Library distributed systems articles](https://aws.amazon.com/builders-library/), and
[Standard Webhooks](https://www.standardwebhooks.com/). Concepts are cloud- and framework-agnostic; client
libraries come from the project's level 2 skills.

## Outbound call fundamentals

1. **Every network call has an explicit timeout.** Set connect, read, and overall request deadlines. Never
   rely on infinite or hidden library defaults.
2. **Retry only safe, transient failures.** Retry network timeouts, connection resets, `429 Too Many
   Requests`, and `5xx` transient errors — never blind-retry `4xx` validation/auth errors.
3. **Use exponential backoff with jitter and a strict cap.** Always add randomized jitter to prevent retry
   storms ("thundering herd"), honor `Retry-After` headers when present, and cap total attempts and
   elapsed time so callers stay within their latency budget.
4. **Make mutations idempotent.** Any retried write (payments, orders, job dispatch, webhook delivery)
   must carry an idempotency key or natural deduplication constraint so duplicate deliveries produce the
   same result once instead of double-charging or duplicating records.
5. **Protect failing dependencies with circuit breakers and bulkheads.** Bound concurrency and queue depth
   per downstream service. When a dependency fails consistently, fail fast (open circuit) and probe
   gradually (half-open) instead of exhausting threads, sockets, or memory.

## Webhooks, queues, and asynchronous work

- **Verify authenticity before parsing or acting.** Validate webhook HMAC signatures (constant-time
  comparison) and reject stale timestamps to prevent replay attacks.
- **Acknowledge fast, process asynchronously.** Validate and persist or enqueue incoming webhooks quickly
  before returning `2xx`; run slow business work out-of-band so senders do not time out and retry storms
  do not build up.
- **Handle out-of-order and duplicate events.** Treat event delivery as at-least-once; check event IDs
  and timestamps/versions before mutating state.
- **Route poison messages to a dead-letter path.** After bounded retries, quarantine unprocessable jobs
  with structured context so they do not block healthy work.

## Graceful degradation and client reconnection

- **Define fallback behavior explicitly.** When a non-critical dependency is down, decide whether to serve
  stale cached data, disable the secondary feature cleanly, or fail fast with a clear user message.
- **Client apps (web, mobile, desktop).** Handle offline/flaky connectivity without silently losing user
  input, cancel stale in-flight requests on navigation, and apply backoff when reconnecting WebSockets or
  polling loops.

## Review checklist

- Every outbound HTTP, RPC, database, or queue call defines explicit timeouts.
- Retries use exponential backoff + jitter, respect `Retry-After`, and skip non-transient `4xx` errors.
- Retried mutating endpoints, workers, and webhook consumers are idempotent.
- Webhook handlers verify signatures in constant time and guard against replay and duplicate delivery.
- Failure of a secondary dependency degrades cleanly without cascading crashes or resource exhaustion.

## References

- [Martin Fowler — CircuitBreaker](https://martinfowler.com/bliki/CircuitBreaker.html) — Version: living bliki — Verified: 2026-12-14
- [AWS Builders' Library — Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) — Version: living article — Verified: 2026-12-14
- [AWS Builders' Library — Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) — Version: living article — Verified: 2026-12-14
- [Standard Webhooks Specification](https://www.standardwebhooks.com/) — Version: 1.0 — Verified: 2026-12-14
- Michael T. Nygard — *Release It!: Design and Deploy Production-Ready Software* (2nd edition, 2018) — Verified: 2026-12-14
