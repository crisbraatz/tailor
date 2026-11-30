# 5. Generate static pages for each locale

Status: Accepted · 2026-11-29

## Context

Visitors need shareable language-specific links and a static hosting target.

## Decision

Prerender English, Brazilian Portuguese, and Spanish routes. Use isolated browser scripts for the locale entry, explicit preferences, and the demonstration.

## Alternatives

A single-page application with client-managed routes.

## Consequences

Visitors can follow direct localized links. The entry route can select a supported browser language and fall back to English.
