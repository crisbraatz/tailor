---
name: modern-web-guidance
description: Offline local entry point for Tailor's pinned selection of Google Chrome's Modern Web Guidance (Apache-2.0) covering Baseline-aligned native HTML, CSS architecture, layout, responsive design, forms, browser JS APIs, and native dialogs/popovers. Use when building or reviewing web markup, stylesheets, forms, or browser-native UI behavior.
license: MIT
---

# Modern web guidance (offline entry point)

Local offline entry point written for Tailor around a pinned, unmodified selection of guides from
[Google Chrome's Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (Apache-2.0),
vendored in `skills/vendor/chrome-modern-web-guidance/`.

- **Browser baseline snapshot**: Baseline Widely Available as of **2026-12-14** (pinned upstream commit
  `f86bda736bdb4cf7391e097b74adb0c2c8b700d0`). Check each project's browser support requirements before
  using Newly Available or Limited Availability features; provide progressive fallbacks where needed.
- **Strictly offline — never run `npx` or network lookups.** Upstream guide prose may mention
  `npx -y modern-web-guidance@latest retrieve ...` for companion guides; **ignore those commands** and
  read only the local vendored files listed below.

## Local guides

Load only the guide(s) relevant to the current web task:

| Topic | Local file | Use when |
|---|---|---|
| Semantic HTML & native landmarks | [html.md](../../vendor/chrome-modern-web-guidance/guides/html.md) | Structuring pages, headings, landmarks, buttons vs. links, native elements over ARIA-heavy `<div>`s. |
| Modern CSS architecture | [css.md](../../vendor/chrome-modern-web-guidance/guides/css.md) | Cascade layers (`@layer`), `:where()`, `:has()`, logical properties, custom properties, theming. |
| CSS layout | [css-layout.md](../../vendor/chrome-modern-web-guidance/guides/css-layout.md) | Grid, Flexbox, subgrid, intrinsic sizing, container-driven layout patterns. |
| Responsive design | [responsive-design.md](../../vendor/chrome-modern-web-guidance/guides/responsive-design.md) | Container queries, fluid typography/spacing, viewport and input-mode adaptation. |
| Native HTML forms | [forms.md](../../vendor/chrome-modern-web-guidance/guides/forms.md) | Semantic form controls, selection matrix, autofill, validation, keyboard and IME-safe submission. |
| Modern browser JavaScript APIs | [js.md](../../vendor/chrome-modern-web-guidance/guides/js.md) | Standard platform APIs (`AbortSignal`, Streams, URL, Intl, structured cloning) over avoidable libraries. |
| Native dialogs & popovers | [dialog.md](../../vendor/chrome-modern-web-guidance/guides/dialog.md) | Modal `<dialog>` (`showModal()`), non-modal `<dialog popover>`, backdrop scroll containment, top-layer overlays. |

## Scope boundaries (no overlap)

- **This skill owns**: native HTML, CSS, forms, overlays, and browser platform API patterns.
- **Visual design direction** → `anthropics-skills/frontend-design`
- **Web interface & polish audit** → `vercel-web-design/web-design-guidelines`
- **Web accessibility (WCAG 2.2)** → `addyosmani-web-quality/accessibility`
- **Core Web Vitals (LCP, INP, CLS)** → `addyosmani-web-quality/core-web-vitals`
- **Motion, gestures & interaction craft** → `emilkowalski-skills/*`

## References

- [Google Chrome — Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) — Commit: `f86bda736bdb4cf7391e097b74adb0c2c8b700d0` (Apache-2.0, [LICENSE](../../vendor/chrome-modern-web-guidance/LICENSE), [SOURCE.md](../../vendor/chrome-modern-web-guidance/SOURCE.md)) — Verified: 2026-12-14
- [Chrome for Developers — Modern Web Guidance docs](https://developer.chrome.com/docs/modern-web-guidance) — Baseline snapshot: 2026-12-14 — Verified: 2026-12-14
