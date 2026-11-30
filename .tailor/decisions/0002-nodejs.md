# 2. Use Node.js LTS for build and CI

Status: Accepted · 2026-11-29

## Context

Astro requires a supported Node version at build time.

## Decision

Pin Node.js 26.13.1 LTS and use its bundled npm 11.20.0 across local and CI runs.

## Alternatives

Node.js 24 LTS.

## Consequences

Build and CI use the same toolchain. Production serves static assets.
