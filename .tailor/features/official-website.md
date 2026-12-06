# Official website experience

## Problem

Visitors need to understand what Tailor does, see it in use, and start from the correct installation instructions. Developers need a stable reference for commands, workflow, skills, and contribution.

## Solution

The static site provides a branded language entry and localized home and Docs pages in English, Brazilian Portuguese, and Spanish. The home explains the benefits of Tailor, displays its supported tools, and lets visitors try two scripted sessions before installing Tailor. A workflow diagram below the demo shows where each kind of skill enters the process. Docs covers installation, commands, automatic updates, agent roles, skills and their upstream sources, quality checks, project memory, open-source community files, and contribution.

## Flow

1. Open the entry route. The brand and a stitched progress line appear before navigation to an explicitly saved or supported browser locale. English is the fallback.
2. Read the localized home. Use the fixed navigation or its mobile menu to reach the demo, installation, or Docs. Language and theme choices are remembered independently.
3. Choose between starting the Encore Festival project, which opens by default, and adding a waitlist for a sold-out show. Send the prepared request. The simulated assistant types into a scrollable transcript. Choose from two fixed replies inside the composer and send the selection.
4. Confirm the interview decisions to see planning, implementation and verification. Each session ends with an example commit. Reset returns the selected session to its prepared request. Use the separate workflow tabs to see how the two processes use skills.
5. Choose or verify the detected operating system, copy the appropriate installer, and invoke `tailor` in a supported AI tool. Follow the website source and project-memory links to inspect the implementation.
6. Open the same-locale `docs/` route for details and contribution resources.

## Acceptance criteria

- **Given** the entry URL is opened, **when** the page first renders, **then** it shows the Tailor wordmark and progress treatment and routes as soon as it can resolve the language. Direct locale links remain usable without JavaScript.
- **Given** a home or Docs page is open, **when** a language or theme is selected, **then** the page kind and the other preference are preserved. An explicit choice is used on later visits.
- **Given** the demo receives the prepared request, **when** a visitor selects and sends fixed choices, **then** the transcript retains prior messages and summarizes their decisions. Planning begins after explicit confirmation. Reset cancels active work and restores the initial request.
- **Given** the demo and workflow each offer two tabs, **when** the home loads, **then** project creation opens first and the selected tabs can change independently by mouse or keyboard.
- **Given** installation is open, **when** the browser identifies a supported operating system or the visitor chooses one, **then** the matching command is shown and available to copy. The visible first-use instructions include the bare `tailor` command outside the demo.
- **Given** a visitor follows Docs, **when** the page loads in a supported locale, **then** installation precedes terminal commands and AI commands, with the skill and contribution references available through the index.
- **Given** the user prefers reduced motion, **when** they browse the home, **then** the logo row and anchor navigation are static and the transcript omits typing animation.

## Implementation

Seven prerendered Astro routes with localized content, shared navigation, two scripted browser-only demos, accessible scenario tabs, workflow diagrams, and local brand assets. Locale and theme are the two independent values stored on the visitor's browser.

## Verification

The seven routes build with zero warnings. Three unit tests and 24 Chromium tests passed, including keyboard, mobile and axe checks. The revised design was approved in the localhost preview on December 6, 2026.

## History

- 2026-11-30 · Implement and approve the official website experience.
- 2026-12-06 · Expand the official demos, workflow diagrams and Docs.
