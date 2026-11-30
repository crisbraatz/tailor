# Design: screens people see

AI-generated interfaces look alike because nobody chose anything. This protocol makes every screen
come from deliberate choices: real references from the user, a token plan checked against the generic
defaults, a visual review of real screenshots and, when the user wants it, their approval before saving.

## When it applies

The project has screens (`state.json` → `platforms` includes `web`, `mobile` or `desktop`) **and** the
command creates, changes or removes something a user sees: a page, a screen, a component, navigation,
copy on screen, a visual style. Detect it during the interview from the user's description,
`features/<slug>.md` and the code (routes, views, components, styles). When unsure, ask one question:
"Will this change anything people see on screen?"

## Design memory: `.tailor/design.md`

Committed with the project. Written by `tailor-new-project` (or `tailor-adopt-project` from the existing
interface) and updated by every command that changes the look. Sections, in this order:

1. **References**: each one with a link (or a file in `.tailor/design/references/`) and what the user likes
   in it, in their words translated to en-US.
2. **Brand**: name, logo and icon (files in `brand/`), and the colors and typefaces that come from them.
3. **Tokens**: 4–6 named colors with hex values, typefaces and their roles, type scale, spacing scale,
   radii, shadows, motion (durations and easing curves).
4. **Layout principles**: alignment, grid, density, how sections are built.
5. **Signature**: the one memorable element; everything around it stays quiet.
6. **Avoid**: project-specific things the user rejected.

**Attachments**: when the user attaches an image and the file exists on disk, copy it into
`.tailor/design/references/` and link it. When the image is only visible in the conversation, describe in
`design.md` what matters in it (colors, type, layout, mood). Never invent a reference.

## Interview

One question per message, as in [interview.md](interview.md).

**New project** (`tailor-new-project`, after the business questions and before technologies):

1. **Brand** (always asked): does the product already have a brand — name, logo, icon?
   - **Yes**: the user attaches the files in the conversation or puts them in the repository (`brand/`). A
     file that is only visible in the conversation must also be placed in the repository; ask for it.
     Read the colors and typefaces from the brand and confirm them.
   - **No**: ask whether Tailor may create the name, logo and icon from the business summary. If yes, ask
     whether the user wants to approve the brand before the interview continues:
     - **Approve now**: create it ([Creating a brand](#creating-a-brand)), show it, adjust until approved,
       then go on to technologies.
     - **Later**: create it at the end of the interview, before the summary, and include it in the summary
       the user confirms.
   The brand defines the colors and typefaces in `design.md`.
2. **References** (only when platforms include web, mobile or desktop): ask for 2–3 sites or apps the user
   admires, as a link or an attachment, and what they like in each. Suggest where to look for the
   destination: websites → Awwwards, Godly, Land-book, Siteinspire; mobile and desktop apps → Mobbin, Apple
   Design Awards, the Material Design gallery. If the user has none or says "you choose", describe three
   clearly different directions in words, recommend one, and let them pick.

**Add, change or remove something with screens** (feature commands):

1. **Screens**: confirm which screens are added, changed or removed.
2. **Look**: if the change follows `design.md`, confirm that. If it needs a kind of screen `design.md` has no
   precedent for, or the user wants a different look, ask for references for it (link or attachment).
   For removals, ask what replaces what disappears (navigation, empty states, links).
3. **Screen approval**: ask "Do you want to see and approve the screens before Tailor saves (commit and
   push)?" Recommend yes for new screens or visible changes, no for small fixes. Record the answer in the
   checkpoint as `screenApproval`.

## Creating a brand

The high tier creates it, loading `frontend-design`, from the business summary and the references:

- **Name**: three options, each with its meaning, one recommended. Tailor cannot check trademarks or
  domains: tell the user to check availability before launching.
- **Logo and icon**: drawn as SVG code (a simple mark plus a wordmark); the icon must stay legible at
  16 px. Platform formats (favicon, app icons) are generated from `brand/icon.svg` in the scaffold.
- **Colors**: 4–6 named hex values; text colors meet WCAG AA contrast on their backgrounds.
- **Typefaces**: open-license fonts (for example SIL OFL), bundled with the project instead of loaded from
  a third-party CDN at runtime.
- Check the result against the generic defaults in `frontend-design`; a brand that would fit any similar
  product is not done.

Write `brand/logo.svg`, `brand/icon.svg` and, for approval, `.tailor/session/brand-preview.html` (logo,
icon at 16, 32 and 512 px, palette, type samples). Tell the user how to open the preview. The brand files are
committed with the scaffold and recorded in `design.md` → Brand (projects without screens: in `project.md`).

## Plan: design direction before code

The high tier loads `frontend-design` and writes, for a new project or a new look:

- **Color**: 4–6 named hex values. **Type**: typefaces and roles, type scale. **Layout**: the concept in a
  sentence plus ASCII wireframes of the main screens. **Principles** and the **signature** element.

Then check the plan against the references and against the generic defaults listed in `frontend-design`
(its calibration section) before any code. If it reads like what any similar project would get, revise
it. Record the result in `design.md`. Features reuse the existing tokens; a new token is a design change
and updates `design.md`.

## Execution

Workers building screens load `frontend-design` (visual direction), `web-design-guidelines` (web interface
rules), `emil-design-eng` (interaction and motion) and, for components that show user data, `break-ui`.
When the screen moves, add `animate` (one animation), `choreograph` (several elements together),
`gestures` and `apple-design` (drag, swipe, sheets, springs) and, on the web, `animation-performance`;
web screens used on phones add `mobile-native`. Platform skills (level 2) and accessibility skills still
apply. When the user describes motion vaguely ("the bouncy thing"), `animation-vocabulary` names it.

## Review: visual gate

Runs with the quality gates in [pipeline.md](pipeline.md) whenever screens changed:

1. Render every touched screen at 390, 768, 1024 and 1440 px wide (apps: the platform's simulator at a
   phone and a large size), light and dark when supported, with the project's browser test tool or
   simulator. Save the screenshots in `.tailor/session/screens/`.
2. The high tier critiques the screenshots against `design.md`, the references and the generic defaults.
   Web code also gets a `web-design-guidelines` review; changed motion gets `review-animations`;
   components with user data get `break-ui` worst-case data; `find-animation-opportunities` and
   `remove-animations` check where motion is missing or has no purpose.
3. A failing critique sends the work back to execution, under the attempt limit.

## Screen approval before saving

When `screenApproval` is true, after every gate passes and before the save step:

1. Show the user where the screenshots are (`.tailor/session/screens/`) and how to open the screens
   locally (the run command and address).
2. Ask for approval or changes. Changes go back to execution and do not count as failed attempts; if they
   change an acceptance criterion, confirm the new criterion first. When the user is unsure between
   directions, offer `prototype` (several genuinely different versions behind a temporary picker, removed
   after the choice). After approval, `learn-taste` turns the user's corrections into rules in
   `design.md` → Avoid (only the rules the user approves).
3. Save only after explicit approval, and record it in the checkpoint so a resumed session does not ask
   again.
