# 1. Use Astro for the website

Status: Accepted · 2026-11-29

## Context

The project needs a multilingual static site with an interactive demonstration.

## Decision

Use Astro 7.4.13 to prerender pages and load browser scripts for interactive elements.

## Alternatives

Eleventy with separately wired browser components.

## Consequences

The build produces static files and the content can use Astro layouts and localized routes.
