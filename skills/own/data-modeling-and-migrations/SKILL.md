---
name: data-modeling-and-migrations
description: Technology-agnostic guidance for data modeling and safe, zero-downtime schema and data migrations across SQL and NoSQL stores. Covers access-pattern design, constraints, forward-only immutable migrations, expand-contract changes, and batched backfills. Use when designing entities, adding persistence, altering schemas, or migrating production data.
license: MIT
---

# Data modeling and migrations

Original guidance written for Tailor, grounded in Martin Fowler and Pramod Sadalge's
[Evolutionary Database Design](https://martinfowler.com/articles/evodb.html) and
[Parallel Change (Expand and Contract)](https://martinfowler.com/bliki/ParallelChange.html). It applies
to relational and document/key-value databases alike; engine-specific syntax and ORM tooling come from
the project's level 2 skills.

## Data modeling principles

1. **Model around real access patterns and invariants.** Start from the queries, consistency requirements,
   and lifecycle of the domain entities — not speculative future tables or collections.
2. **Enforce invariants at the storage boundary when supported.** Use primary keys, unique constraints,
   foreign keys, check constraints, and non-null rules so invalid state cannot slip in through another
   code path.
3. **Choose stable identifiers.** Keep internal primary keys immutable and independent of user-editable
   fields (such as email or display name). Distinguish internal IDs from public/external IDs when
   enumeration is a risk.
4. **Index for real queries, not every column.** Add indexes for lookups, joins, uniqueness, and sort
   orders actually executed by the application; remember every extra index slows writes and increases
   storage.
5. **Plan retention, soft vs. hard delete, and auditability early.** Decide upfront which records must be
   permanently deletable (privacy/compliance), which need audit history, and how timestamps/time zones
   are stored (always UTC at rest).

## Safe migration rules

1. **Every change is versioned and automated.** Never alter production schemas or data by hand. Commit
   every migration in order in the repository.
2. **Deployed migrations are immutable.** Never edit a migration that has already run in a shared or
   production environment; write a new forward migration to correct or reverse it.
3. **Separate structural changes from data backfills.** Keep schema changes (DDL) and large data
   transformations (DML/backfills) in separate steps so locks stay short and failures are isolated.
4. **Use Expand and Contract for breaking changes.** Never rename, retype, or drop an actively read
   column/field in a single deploy:
   - **Expand**: add the new nullable column/field or structure alongside the old one.
   - **Dual-write / backfill**: write both old and new representations; backfill existing records in small,
     idempotent batches.
   - **Switch reads**: move application reads to the new representation and verify.
   - **Contract**: stop writing the old representation and drop it in a later migration after rollback
     safety is no longer needed.
5. **Avoid long blocking locks on populated data.** Prefer online/non-blocking index creation, short lock
   timeouts, and nullable/default-safe additions when tables or collections hold production volume.
6. **Test migrations on realistic data.** Verify migrations against non-empty fixture data (including edge
   cases like nulls, duplicates, and older schema rows), not only on an empty database.

## Review checklist

- Schema and constraint changes match real queries and protect core domain invariants.
- No already-applied migration file was modified in place.
- Breaking renames, type changes, or removals follow Expand and Contract (or document explicit downtime
  approved by the user).
- Large backfills are batched, resumable/idempotent, and separated from structural migrations.
- Down/recovery plan is documented (forward rollback migration or backup restore before destructive steps).

## References

- [Martin Fowler & Pramod Sadalge — Evolutionary Database Design](https://martinfowler.com/articles/evodb.html) — Version: living article — Verified: 2026-12-14
- [Martin Fowler — Parallel Change (Expand and Contract)](https://martinfowler.com/bliki/ParallelChange.html) — Version: living bliki — Verified: 2026-12-14
- Pramod Sadalge & Scott Ambler — *Refactoring Databases: Evolutionary Database Design* (2006) — Verified: 2026-12-14
