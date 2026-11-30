# 4. Use native CSS

Status: Accepted · 2026-11-29

## Context

The site uses a shared theme and motion for a small set of bespoke interactions.

## Decision

Use CSS custom properties for tokens and scoped Astro styles for components.

## Alternatives

Tailwind CSS utility classes.

## Consequences

Components can express local styles and share tokens across the light and dark themes.
