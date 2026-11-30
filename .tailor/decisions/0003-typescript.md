# 3. Use strict TypeScript

Status: Accepted · 2026-11-29

## Context

Localized content and browser interactions need type-safe contracts.

## Decision

Use TypeScript 6.0.3 with strict Astro diagnostics.

## Alternatives

JavaScript with JSDoc.

## Consequences

The type checker covers the Astro components and supporting scripts using a version compatible with Astro’s diagnostic tooling.
