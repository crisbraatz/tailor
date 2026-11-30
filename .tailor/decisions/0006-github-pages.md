# 6. Deliver the website through GitHub Pages

Status: Accepted · 2026-11-29

## Context

The website lives alongside the tool in the same repository, with source in the orphan gh-pages branch.

## Decision

Use GitHub Actions to validate gh-pages and publish artifacts from an explicitly tagged website commit after validation.

## Alternatives

Publish the source branch directly or use a separate deployment repository.

## Consequences

The scaffold push only runs CI. Publication requires a tagged website build with an index page and a configured Pages environment.
