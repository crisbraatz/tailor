# Website design

## References

- [Two-Do](https://twodo.design/) informs product storytelling through an interactive demonstration, the editorial visual direction, and motion that signals a change in state.

## Brand

Use the existing Tailor wordmark and icons in `brand/`. Use the matching light or dark artwork and preserve its outlined lettering and proportions. The display, reading, and command type stacks are independent of the wordmark.

## Tokens

The CSS is in `src/styles/theme.css`.

| Token     | Value     | Role                              |
| --------- | --------- | --------------------------------- |
| Paper     | `#f8f4ec` | Light surface and dark foreground |
| Ink       | `#1b1c19` | Light foreground and dark surface |
| Vermilion | `#d83c26` | Light theme mark and accent       |
| Coral     | `#ff664d` | Dark theme mark and accent        |

Use Georgia for editorial headings, system sans for reading and controls, and system monospace for commands. The type scale is 16, 20, 28, 40, and up to 64 px. Spacing is 4, 8, 12, 16, 24, 40, 64, and 96 px. Use flat surfaces with square or 4 px corners. Use ease-out timing at 160 ms for feedback and 320 ms for the demonstration. A reduced-motion preference removes these durations. Verify contrast in each theme and state.

## Layout principles

Give the narrative and the demonstration room to sit side by side on wide screens. On narrow screens, show the result immediately after each answer in reading order. The product flow goes from introduction through installation and first use, with an affordance to open the separate technical section. Keep language and theme reachable. Give the brief locale entry a centered mark, with a direct link for each supported locale when the visitor needs one.

## Signature

A vermilion line connects an interview answer to the project decision it produces. Use a short version of the same line beneath the mark at locale entry. Route as soon as the language is resolved.

## Avoid

Use an editorial layout with flat surfaces and restrained accents. Keep movement tied to a state change or a visitor action.
