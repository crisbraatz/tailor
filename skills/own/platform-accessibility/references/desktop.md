# Desktop accessibility

Aligned with [W3C WCAG2ICT (WCAG 2.2)](https://www.w3.org/TR/wcag2ict/) and official platform guidance:
[Microsoft — Accessibility in Windows apps](https://learn.microsoft.com/windows/apps/design/accessibility/accessibility),
[Apple — macOS accessibility](https://developer.apple.com/accessibility/),
[GNOME — Accessibility for developers](https://developer.gnome.org/documentation/guidelines/accessibility.html),
[Electron — Accessibility](https://www.electronjs.org/docs/latest/tutorial/accessibility).

| Area | Check |
|---|---|
| Keyboard | Everything works with the keyboard alone; logical tab order; no keyboard traps; standard shortcuts. |
| Focus | Focus is always visible, never obscured by sticky toolbars or floating panels, and moves predictably into and out of dialogs. |
| Dragging & pointer | Every dragging interaction has a single-click or keyboard alternative; pointer targets stay comfortably spaced. |
| Screen reader | Controls expose name, role and state through the OS accessibility API (UI Automation, NSAccessibility, AT-SPI); test with Narrator, NVDA or VoiceOver. |
| High contrast | The app follows Windows contrast themes and macOS increased contrast; no information lost. |
| Scaling | Usable at 200% scaling and with larger system text. |
| Contrast and color | 4.5:1 for text, 3:1 for UI components; never color alone. |
| Authentication | Sign-in allows paste and password managers; avoid cognitive tests or redundant data entry. |
| Motion | Respect the OS reduce-motion setting. |
| Errors | Errors are announced and explained next to the field. |

Electron apps also apply the web accessibility skill (`addyosmani-web-quality/accessibility`) to their
renderer content.
