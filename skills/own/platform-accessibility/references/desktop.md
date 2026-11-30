# Desktop accessibility

Official guidance: [Microsoft — Accessibility in Windows apps](https://learn.microsoft.com/windows/apps/design/accessibility/accessibility),
[Apple — macOS accessibility](https://developer.apple.com/accessibility/),
[GNOME — Accessibility for developers](https://developer.gnome.org/documentation/guidelines/accessibility.html),
[Electron — Accessibility](https://www.electronjs.org/docs/latest/tutorial/accessibility).

| Area | Check |
|---|---|
| Keyboard | Everything works with the keyboard alone; logical tab order; no keyboard traps; standard shortcuts. |
| Focus | Focus is always visible and moves predictably, including into and out of dialogs. |
| Screen reader | Controls expose name, role and state through the OS accessibility API (UI Automation, NSAccessibility, AT-SPI); test with Narrator, NVDA or VoiceOver. |
| High contrast | The app follows Windows contrast themes and macOS increased contrast; no information lost. |
| Scaling | Usable at 200% scaling and with larger system text. |
| Contrast and color | 4.5:1 for text, 3:1 for UI components; never color alone. |
| Motion | Respect the OS reduce-motion setting. |
| Errors | Errors are announced and explained next to the field. |

Electron apps also apply the web accessibility skills to their renderer content.
