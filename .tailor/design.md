# Website design

## References

- [Two-Do](https://twodo.design/) informs product storytelling through an interactive demonstration, the editorial visual direction, and motion that signals a change in state.

- [Tailor artwork](../brand/tailor.png) supplies the drafting grid, measurement marks, and dashed stitch. The visual metaphor represents software made to measure.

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

Use Georgia for editorial headings, system sans for reading and controls, and system monospace for commands. The type scale is 16, 20, 28, 40, and up to 64 px. Spacing is 4, 8, 12, 16, 24, 40, 64, and 96 px. Use flat surfaces with square or 4 px corners. Use short ease-out control feedback, progressive typing for the simulated assistant, and smooth travel for in-page links. A reduced-motion preference settles the transcript, logos, and anchor scrolling immediately. Verify contrast in each theme and state.

## Layout principles

Use a separate introduction and demo, with the hero focused on Tailor's promise and the first-use path. Place the tool strip directly below the hero. Center its heading and use the row itself as the accessible animation control. Arrange the benefits as icon-led editorial lists. Keep the navbar fixed at the top and compact on small screens.

Give the coding demo a macOS-inspired window frame, a reset on the right, and an internally scrolling transcript. Keep the composer and Send the same height, with fixed replies inside the field. Give the demo and workflow diagram independent tab sets, with project creation first in each. Keep interview confirmation visible in the composer before planning begins. Place the workflow diagram after the demo and attach skill labels to the stages where they apply. Preserve the Docs sidebar and installation-first reading order. Give the brief locale entry a centered mark, a progress stitch, and a direct link for each supported locale.

## Signature

A vermilion line connects an interview answer to the project decision it produces. Use a short version of the same line beneath the mark at locale entry. Route as soon as the language is resolved.

## Avoid

Use an editorial layout with flat surfaces and restrained accents. Keep motion restrained and give users control over any ongoing animation.
