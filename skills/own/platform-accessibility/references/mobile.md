# Mobile accessibility

Aligned with [W3C WCAG2ICT (WCAG 2.2)](https://www.w3.org/TR/wcag2ict/) and official platform guidance:
[Apple — Accessibility](https://developer.apple.com/accessibility/),
[Apple Human Interface Guidelines — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility),
[Android — Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility),
[Flutter — Accessibility](https://docs.flutter.dev/ui/accessibility),
[React Native — Accessibility](https://reactnative.dev/docs/accessibility).

| Area | Check |
|---|---|
| Screen reader | Every interactive element has a meaningful label (VoiceOver, TalkBack); decorative images are hidden; related elements are grouped; reading order follows the visual order. |
| Roles and state | Buttons, toggles, headings and links expose their role and state (selected, disabled, expanded). |
| Dynamic text | Layouts support the largest system font sizes (Dynamic Type, font scale) without clipping or overlap. |
| Contrast | Text and essential icons meet at least 4.5:1 (3:1 for large text and UI components); never rely on color alone. |
| Touch targets | At least 44×44 pt (iOS) or 48×48 dp (Android), with spacing between targets. |
| Gestures & dragging | Every custom, multi-finger, or dragging gesture has a simple single-pointer alternative (a button or an accessibility action). |
| Focus visibility | Focused elements are never hidden behind sticky headers, toolbars, or floating overlays. |
| Authentication | Sign-in supports password managers, passkeys, or paste; never require cognitive puzzles or re-entering already provided information. |
| Motion | Respect reduce-motion settings; no auto-playing animation that cannot be paused. |
| Forms | Labels stay visible; errors are announced and explained; input types match the content. |
| Orientation | Content works in portrait and landscape unless a task requires one. |
| Time | No time limits, or they can be extended. |
