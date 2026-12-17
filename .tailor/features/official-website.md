# Official website experience

## Problem

Visitors need to understand what Tailor does beyond raw AI prompting, see all Tailor commands in action, and start from the correct installation instructions. Developers need an accurate, scannable Tailor 2.0.0 reference for commands, two-tier orchestration, skills, budgets, security gates, and contribution.

## Solution

The static site provides a dark-default branded locale splash with complete OpenGraph/Twitter metadata and localized home and Docs pages in English, Brazilian Portuguese, and Spanish. The home contrasts loose AI prompting against Tailor's workflow, presents verified tool compatibility in a circular stitched showcase, introduces Tailor in a dedicated responsive promo video section (`#video`) swapping localized `16:9` desktop and `4:5` mobile videos with matching cover posters and optional WebVTT captions, lets visitors step through all 10 Tailor commands on the Encore Festival project in an interactive demo and vertical stitched workflow, explains the two-tier architecture and three skill levels with exclusive 3D flip cards, guides OS-aware installation, and answers key onboarding questions in an exclusive FAQ. Docs provides an editorial Tailor `v2.0.0` reference with active sidebar scroll-spy covering installation, CLI & automatic updates, all 10 AI commands, two-tier orchestration & context budgets, bundled skills and upstream sources, protected quality & security gates, project memory, open-source community files, and contribution.

## Flow

1. Open the entry route (`/tailor/`). A dark-default splash with the Tailor wordmark and stitched spinner pill appears briefly while resolving the saved or browser locale (English fallback), preserving any URL `#hash`, and redirecting in `280 ms` (`0 ms` with reduced motion). Without JavaScript, `<noscript>` exposes direct links to `/tailor/en/`, `/tailor/pt-br/`, and `/tailor/es/`.
2. Read the localized home. Use the fixed navigation or mobile menu to jump across sections or switch to Docs. Language and theme choices are remembered independently.
3. Watch the localized promo video right below the Hero (`#video`), automatically served as `16:9` on desktop/tablet and `4:5` on mobile with matching posters, `preload="none"`, and optional WebVTT captions.
4. Compare raw AI prompting with Tailor and flip individual 3D detail cards (opening one flips back any previously open card).
5. Pick any of the 10 Tailor commands from the Encore Festival dropdown in the interactive demo. Send the prepared request, choose fixed replies inside the composer, confirm the summary, and watch planning, implementation, verification, and the resulting verification card unfold with distinct Tailor vs. user speaker styling. Reset restores the active scenario.
6. Explore the vertical stitched workflow using its independent 10-command dropdown, inspect each stage's 3D card and sticky Evidence card, and review the two-tier / 3-level skill cards.
7. Verify the detected operating system, copy the installer, run `tailor` in a supported AI tool, or expand one FAQ item at a time.
8. Open the same-locale `docs/` route for the `v2.0.0` technical reference, using quick-jump pills or the active scroll-spy sidebar index.

## Acceptance criteria

- **AC-1** — **Given** the entry URL is opened with JavaScript enabled, **when** the page first renders, **then** it displays a dark-default splash with only the Tailor wordmark and stitched spinner pill (zero visible links) and routes as soon as the locale resolves while preserving `#hash`. Without JavaScript, `<noscript>` provides direct locale links. Every route includes complete OpenGraph, Twitter, canonical, and `hreflang` metadata with a valid `og-image.png`.
- **AC-2** — **Given** a localized home page is opened on desktop (`>= 44rem`) or mobile (`< 44rem`), **when** the promo video section (`#video`) renders or the viewport crosses `44rem`, **then** it selects the matching locale `16:9` or `4:5` MP4 and cover poster with `preload="none"`, exposes an optional WebVTT `<track kind="captions">`, and causes zero horizontal overflow.
- **AC-3** — **Given** a home or Docs page is open, **when** a language or theme is selected, **then** the page kind and the other preference are preserved across visits.
- **AC-4** — **Given** multiple 3D flip cards or FAQ items exist on the home page, **when** a visitor opens one flip card or FAQ item, **then** any previously open card or FAQ item closes automatically.
- **AC-5** — **Given** the demo receives a prepared request for any of the 10 Tailor commands, **when** a visitor selects fixed choices and confirms, **then** the transcript differentiates Tailor, user, and pipeline turns, completes delivery, updates the verification card, and resets cleanly on demand.
- **AC-6** — **Given** the vertical workflow is visible, **when** a visitor switches between any of the 10 Tailor commands, **then** the stitched stages, skill chips, and Evidence card update independently from the demo.
- **AC-7** — **Given** installation is open, **when** the browser identifies a supported operating system or the visitor chooses one, **then** the matching command is shown and copyable, and the bare `tailor` command remains visible outside the demo.
- **AC-8** — **Given** a visitor browses Docs in a supported locale, **when** they scroll through sections, **then** the `v2.0.0` reference badge is shown (without a version dropdown), installation precedes CLI and AI commands, and the sidebar highlights the active section in vermilion/coral (`aria-current="location"`).
- **AC-9** — **Given** the user prefers reduced motion, **when** they browse the site, **then** stitch animations and anchor navigation settle immediately, the entry splash redirects without delay, and the demo omits typing animation.
- **AC-10** — **Given** the generated site, **when** validation runs, **then** all seven pages have resolvable internal links, language alternates and social metadata. The six localized pages have distinct descriptions, matching section structure by page kind and no identical long paragraphs across languages.
- **AC-11** — **Given** a full checkout, **when** Docs are checked, **then** command names and the release badge match the commands and latest release in `origin/main`.
- **AC-12** — **Given** a build, **when** quality checks run, **then** the site stays within the documented asset budgets, no unused exports or dependencies are reported, and Playwright requires tests on all three engines.
- **AC-13** — **Given** the public website, **when** the maintainer verifies delivery, **then** external destinations respond and GitHub reports the intended PR, status, deletion and force-push rules for `gh-pages`.

## Implementation

Seven prerendered Astro routes (`/` plus `en`, `pt-br`, and `es` home and `docs/` pages) with shared `SiteMeta.astro` social/SEO tags, `PromoVideo.astro` responsive `16:9`/`4:5` localized video showcase with WebVTT captions, `FlipCard.astro` exclusive 3D cards, `BenefitIcon.astro` semantic SVG icons, `ToolShowcase.astro` circular stitch hoop, `InterviewDemo.astro` + `DemoSession.astro` 10-command Encore Festival simulator, `ProcessFlow.astro` vertical stitched workflow, active scroll-spy Docs layout, WebKit-safe `<clipPath>` Antigravity SVG mark, and local OpenCode marks.

## Verification

The owner approved the responsive video and home layout on 2026-12-15. The 2026-12-17 technical changes preserve the design. Browser evidence below refers to the suites in `tests/browser/` on Chromium, Firefox and WebKit. Automated accessibility scans cover selected WCAG rules and do not certify conformance.

| Criterion | Method    | Evidence                                                                                                                                                                                 | Verdict |
| --------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| AC-1      | automated | `entry.spec.ts` covers the splash, locale negotiation, fragment and no-script fallback. `publication.spec.ts` checks all routes. `budgets.test.ts` checks the PNG header and dimensions. | passed  |
| AC-2      | automated | `localized.spec.ts` switches all three videos between 1280 and 390 px and checks source, poster, preload, track language and overflow.                                                   | passed  |
| AC-3      | automated | `localized.spec.ts` changes language from Docs, returns via the entry and restores the saved theme.                                                                                      | passed  |
| AC-4      | automated | The three localized home cases in `localized.spec.ts` exercise exclusive cards and FAQ items.                                                                                            | passed  |
| AC-5      | automated | `onboarding.spec.ts` completes and resets all ten scenarios. The guided feature case checks speakers and verification evidence.                                                          | passed  |
| AC-6      | automated | The independent workflow case selects every scenario and checks its steps, evidence panel and command after demo interaction.                                                            | passed  |
| AC-7      | automated | The platform unit test and onboarding installer case cover detection, selection, copy and first use. Chromium uses the system clipboard. Firefox and WebKit use a stub.                  | passed  |
| AC-8      | automated | Localized Docs cases check the badge and ordered sections. The sidebar scroll case verifies active state and `aria-current`.                                                             | passed  |
| AC-9      | automated | Reduced-motion entry, static seams, anchor navigation and immediate interview interactions run in the entry, localized and onboarding suites.                                            | passed  |
| AC-10     | automated | `publication.spec.ts` inspects the rendered HTML with scripting disabled, including local files, fragments, social tags, language alternates and translation checks.                     | passed  |
| AC-11     | automated | `publication.spec.ts` compares each Docs command list against `origin/main:commands` and the badge against the first released version in the CLI changelog.                              | passed  |
| AC-12     | automated | `npm run check` runs Knip, the five aggregate budgets, PNG and platform checks, and three Playwright projects without empty-suite mode.                                                  | passed  |
| AC-13     | automated | `npm run check:links` verified 40 destinations. GitHub returned four active branch rules under ruleset 29772964 with zero required approvals and the Actions check `validate`.           | passed  |

## History

- 2026-11-30 · Implement and approve the official website experience.
- 2026-12-06 · Expand the official demos, workflow diagrams and Docs.
- 2026-12-15 · Redesign Home, Docs, and entry splash for Tailor 2.0.0 with circular stitched motifs, exclusive 3D flip cards and FAQ, 10-command Encore demo and vertical workflow, Docs active scroll-spy and `v2.0.0` reference badge, Safari-safe Antigravity SVG, and unified OpenGraph metadata.
- 2026-12-15 · Add the localized responsive promo video showcase (`#video`, `PromoVideo.astro`) with `16:9` desktop / `4:5` mobile swapping, optimized MP4/cover assets, and WebVTT captions.
- 2026-12-17 · Number the acceptance criteria and verify the publication, toolchain and website protection rules.
