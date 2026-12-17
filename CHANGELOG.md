# Website changelog

This log covers the [Tailor website](https://crisbraatz.github.io/tailor/). Website tags use the `website-v` prefix. The [CLI changelog](https://github.com/crisbraatz/tailor/blob/main/CHANGELOG.md) tracks the tool separately.

## Unreleased

## [2.1.1] - 2026-12-17

### Added

- Firefox and WebKit coverage alongside Chromium, including complete walkthroughs of all ten commands.
- Checks for broken links, localized content, social metadata, asset sizes, unused code and drift from the CLI command list and release version.
- An [accessibility guide](ACCESSIBILITY.md) and a [contributor walkthrough](README.md#follow-one-feature-from-request-to-test).

### Changed

- Updated the Node.js and Astro toolchain, code checks and CI scanners. The local version is pinned in [`.node-version`](.node-version).
- Website changes now require a pull request to `gh-pages` and a successful `validate` check.

### Removed

- Unused legacy artwork and duplicate SRT downloads. The video player continues to use localized WebVTT captions.

## [2.1.0] - 2026-12-15

### Added

- Localized promotional videos, posters and captions with landscape and portrait layouts.

## [2.0.1] - 2026-12-15

### Security

- Updated `css-what` to the patched release 8.1.0.

## [2.0.0] - 2026-12-15

### Changed

- Redesigned Home, Docs and language detection for Tailor 2.0. Added unified social metadata, interactive command examples and a workflow explorer.

## [1.0.3] - 2026-12-06

### Security

- Updated `minimatch` to a patched version.

## [1.0.2] - 2026-12-06

### Changed

- Expanded interactive demos, workflow diagrams and technical documentation.

## [1.0.1] - 2026-11-30

### Added

- First complete multilingual website with installation guidance and an interactive demo.

## [1.0.0] - 2026-11-29

### Added

- Initial Astro project and GitHub Pages delivery workflow.

[2.1.1]: https://github.com/crisbraatz/tailor/compare/website-v2.1.0...website-v2.1.1
[2.1.0]: https://github.com/crisbraatz/tailor/tree/website-v2.1.0
[2.0.1]: https://github.com/crisbraatz/tailor/tree/website-v2.0.1
[2.0.0]: https://github.com/crisbraatz/tailor/tree/website-v2.0.0
[1.0.3]: https://github.com/crisbraatz/tailor/tree/website-v1.0.3
[1.0.2]: https://github.com/crisbraatz/tailor/tree/website-v1.0.2
[1.0.1]: https://github.com/crisbraatz/tailor/tree/website-v1.0.1
[1.0.0]: https://github.com/crisbraatz/tailor/tree/website-v1.0.0
