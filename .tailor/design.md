# Website design

## References

- [Two-Do](https://twodo.design/) informs product storytelling through an interactive demonstration, the editorial visual direction, and motion that signals a change in state.

- [Tailor artwork](../brand/tailor.png) supplies the drafting grid, measurement marks, and dashed stitch. The visual metaphor represents software made to measure.

## Brand

Use the existing Tailor wordmark and icons in `brand/`. Use the matching light or dark artwork and preserve its outlined lettering and proportions. The display, reading, and command type stacks are independent of the wordmark. Keep OpenGraph (`public/og-image.png`, `1200×630`) and touch (`public/apple-touch-icon.png`, `180×180`) assets derived from `brand/`.

## Tokens

The CSS is in `src/styles/theme.css`.

| Token     | Value     | Role                              |
| --------- | --------- | --------------------------------- |
| Paper     | `#f8f4ec` | Light surface and dark foreground |
| Ink       | `#1b1c19` | Light foreground and dark surface |
| Vermilion | `#d83c26` | Light theme mark and accent       |
| Coral     | `#ff664d` | Dark theme mark and accent        |

Use Georgia for editorial headings, system sans for reading and controls, and system monospace for commands. The type scale is 16, 20, 28, 40, and up to 64 px. Spacing is 4, 8, 12, 16, 24, 40, 64, and 96 px. Pair flat editorial surfaces with circular stitched motifs — rotating dashed stitch hoop in the Hero tool showcase, circular double-ring medallions, pill badges, circular FAQ indicators, and rounded 3D flip cards — rather than boxy squares. Use short ease-out control feedback, progressive typing for the simulated assistant, and smooth travel for in-page links. A reduced-motion preference settles the transcript, stitch hoop, workflow seams, and anchor scrolling immediately. Verify contrast in each theme and state.

## Layout principles

Use a two-column hero pairing Tailor's promise (without promotional version numbers) with the circular stitched tool showcase for the five verified AI tools (Claude Code, OpenAI Codex, GitHub Copilot, Antigravity CLI, and OpenCode) plus experimental/standard support note, with no animation pause button. Keep the navbar fixed at the top and compact on small screens.

Follow the hero with a dedicated editorial video showcase (`#video`) framed in a rounded coral-stitched border (`1px dashed`) that switches cleanly between the localized `16:9` master on desktop/tablet (`>= 44rem`) and `4:5` vertical master on mobile (`< 44rem`, capped at `78svh`) with matching cover posters, `preload="none"`, and optional WebVTT captions (`<track kind="captions">`).

Lead "Why Tailor" with a before/after contrast panel ("Loose AI prompt" vs. "With Tailor") followed by six interactive 3D flip cards with semantic geometric icons. Enforce exclusive expansion site-wide: flipping any card flips back any previously open card, and expanding an FAQ item collapses any other open FAQ item.

Give the coding demo a macOS-inspired window frame, a grouped `<select>` dropdown covering all 10 Tailor commands on the Encore Festival project, a reset on the right, an internally scrolling transcript with distinct speaker styling (Tailor coral left, You sky-teal right, pipeline dashed amber), and a dynamic verification card below the terminal. Keep the composer and Send the same height, with fixed replies inside the field and interview confirmation visible before planning begins.

Follow the demo with a vertical stitched workflow spine (`01`→`N`) using circular medallions, 3D flip cards, a sticky Evidence card, and an independent 10-command grouped dropdown. Follow the workflow with four 3D flip cards explaining the two-tier architecture and three skill levels, then installation (preserving the bare `tailor` command), and an exclusive seven-item FAQ.

Preserve the Docs sidebar and installation-first reading order, enhanced with a single understated `v2.0.0` reference badge (no version dropdown), quick-jump pills, one circular stitched icon medallion per section, rounded definition cards, and an active vermilion/coral scroll-spy in `.technical-index`.

Give the brief locale entry (`/tailor/`) a dark-default splash (`#1b1c19` with a subtle 48 px coral drafting grid) showing only the dark Tailor wordmark and a circular stitched spinner pill while resolving the locale in `280 ms` (`0 ms` with reduced motion). Keep direct locale links exclusively inside `<noscript>`, and emit full OpenGraph, Twitter, canonical, and `hreflang` metadata via `SiteMeta.astro` on every route.

## Signature

A vermilion/coral dashed stitch connects every layer of the site — from the circular stitch hoop in the hero and the vertical workflow spine to the stitched spinner pill at locale entry.

## Avoid

Avoid boxy grids, animation pause controls in the hero, promotional version numbers on the Home page, version-switcher dropdowns in Docs, and visible language-link chrome on the JavaScript-enabled locale redirect splash. Keep motion GPU-composited and restrained.
