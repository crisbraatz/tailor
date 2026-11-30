---
name: platform-accessibility
description: Essential accessibility for native mobile (iOS, Android, cross-platform) and desktop (Windows, macOS, Linux, Electron) apps, based on WCAG principles and each platform's official guidance. Use when building or reviewing any non-web user interface.
license: MIT
---

# Platform accessibility

Original guidance written for Tailor. WCAG is written for the web, but its four principles —
perceivable, operable, understandable, robust — apply to any interface; each platform implements them
with its own APIs. Web interfaces use the web accessibility skills instead.

Apply only the sections for the platforms in `.tailor/state.json` → `platforms`:

- [Mobile](references/mobile.md)
- [Desktop](references/desktop.md)

## In the pipeline

- **Execution**: build every screen with the platform's accessibility APIs from the start (labels, roles,
  traits, focus order). Retrofitting costs more.
- **Tests**: use the platform's automated accessibility checks where they exist (for example Xcode
  Accessibility Inspector audits, Android Accessibility Test Framework / Espresso checks, Windows
  Accessibility Insights). Fail the build on violations when the tool allows it.
- **Review**: walk the checklist for the changed screens; report screen, element, problem and fix.
- **Manual checks**: automated tools catch a minority of problems. Write a short checklist for the user to
  try with the screen reader (VoiceOver, TalkBack, Narrator, NVDA) in `features/<slug>.md`.

Official platform skills (for example Apple's accessibility skills bundled with Xcode) are added as level 2
skills when the project uses that technology, and take precedence for platform details.
