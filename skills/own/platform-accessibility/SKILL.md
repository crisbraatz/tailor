---
name: platform-accessibility
description: Essential accessibility for native mobile (iOS, Android, cross-platform) and desktop (Windows, macOS, Linux, Electron) apps, based on W3C WCAG2ICT (WCAG 2.2) principles and each platform's official guidance. Use when building or reviewing any non-web user interface.
license: MIT
---

# Platform accessibility

Original guidance written for Tailor. [W3C WCAG2ICT](https://www.w3.org/TR/wcag2ict/) maps WCAG 2.2's
four principles — perceivable, operable, understandable, robust — to non-web software (native mobile and
desktop apps), where each platform implements them through its native accessibility APIs. Web interfaces
use the web accessibility skill (`addyosmani-web-quality/accessibility`) instead.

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

## References

- [W3C WCAG2ICT — Guidance on Applying WCAG 2 to Non-Web ICT](https://www.w3.org/TR/wcag2ict/) — Version: WCAG 2.2 Note — Verified: 2026-12-14
- [Apple Human Interface Guidelines — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) — Version: living documentation — Verified: 2026-12-14
- [Android Developers — Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility) — Version: living documentation — Verified: 2026-12-14
- [Microsoft Learn — Accessibility in Windows apps](https://learn.microsoft.com/windows/apps/design/accessibility/accessibility) — Version: living documentation — Verified: 2026-12-14
- [GNOME — Accessibility for developers](https://developer.gnome.org/documentation/guidelines/accessibility.html) — Version: living documentation — Verified: 2026-12-14
- [Electron — Accessibility](https://www.electronjs.org/docs/latest/tutorial/accessibility) — Version: living documentation — Verified: 2026-12-14
