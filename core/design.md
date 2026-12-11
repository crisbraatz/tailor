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
2. **Brand**: name, logo, icon, Open Graph image (recorded actual paths in `brand/`, or existing paths
   on adopted projects until migrated), theme mode support (`light-dark` or `single`), and the colors
   and typefaces that come from them.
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

1. **Brand** (always asked): does the product already have a brand — name, logo, and icon?
   - **Yes (existing brand)** → follow [Bringing an existing brand](#bringing-an-existing-brand):
     warn the user upfront to place **copies** of only their essential brand files into `brand/`
     (so Tailor can organize and clean up that folder automatically), inspect what they placed, ensure
     both logo and icon exist (at least good-quality PNG; SVG is great when already present, without
     forcing or mentioning SVG to laypersons), normalize filenames, evaluate light/dark contrast and
     missing Open Graph image, and ask explicit approval for any asset Tailor generates.
   - **No (Tailor creates the brand)** → ask whether Tailor may create the identity from the business
     context and references. If yes, follow [Creating a brand](#creating-a-brand): generate **3 simple
     logo image options** immediately (never an HTML page or full branding kit), show them and
     checkpoint pending approval before continuing to decisions or screens that depend on the brand,
     iterate on feedback until approved, then generate the final `brand/` assets and confirm them.
   The approved brand defines the colors, typefaces, and `themeModes` in `design.md` and `state.json`.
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
3. **Brownfield brand normalization**: if the project was adopted with non-standard brand paths outside
   `brand/` and this feature touches branding, headers, icons, themes, README, or site metadata, move
   those assets into `brand/` under Tailor's naming convention and update every reference cleanly within
   the feature's scope.
4. **Screen approval**: ask "Do you want to see and approve the screens before Tailor saves (commit and
   push)?" Recommend yes for new screens or visible changes, no for small fixes. Record the answer in the
   checkpoint as `screenApproval`. This remains separate from generation-time brand approval.

## Asset naming and storage contract

`brand/` in the repository **is** the committed brand kit. Never create HTML brand showcases or
marketing pages (`brand-preview.html` or similar).

- **Logo**: `brand/<project-slug>-logo[-light|-dark].<ext>`
- **Icon**: `brand/<project-slug>-icon[-light|-dark].<ext>`
- **Open Graph / social image**: `brand/<project-slug>.png` (always generated when Tailor creates a
  brand, even when neither mark uses theme variants).

Rules:
- The `[-light|-dark]` suffix is optional and **each asset chooses variants independently** (for
  example, a two-theme logo `brand/acme-logo-light.svg` + `brand/acme-logo-dark.svg` can pair with a
  single icon `brand/acme-icon.svg`).
- Generate only the formats required by the approved identity and target platforms.
- Record all actual paths in `.tailor/state.json` → `brand` and in `.tailor/design.md` → Brand (or
  `.tailor/project.md` for projects without screens). Use the recorded paths everywhere: platform icon
  generation (favicon, app icons), `README.md` (`<picture>` for light/dark or `<img>` for single mark),
  and site/Open Graph metadata.
- **Older Tailor projects**: when a project initialized by an earlier Tailor version still uses legacy
  `brand/logo.<ext>` or `brand/icon.<ext>`, the next mutating command renames them to Tailor's standard
  `brand/<project-slug>-...` names, updates every reference in code, docs, and `.tailor/`, and verifies
  all links and builds pass ([migrations.md](migrations.md)).

## Bringing an existing brand

1. **Upfront copy instruction**: before the user puts files in `brand/`, instruct them (in plain words
   adapted to `profile`) to place **copies** of only their essential brand files into `brand/` inside
   the project folder, explaining that Tailor will automatically organize that folder and remove
   unrelated files or subfolders.
2. **Inspect and clean `brand/`**: examine everything placed in `brand/`. Remove unrelated/invalid files
   and any subfolders automatically (do not ask extra permission since the user was warned upfront) and
   tell the user in plain language that only the essential brand assets were kept. Never narrate
   internal filename renames.
3. **Validate minimum required assets (both logo and icon)**:
   - Require a usable **logo** and **icon**, at minimum a good-quality PNG (if SVG is already provided,
     keep and use it, without forcing or mentioning SVG to a layperson).
   - Missing usable image quality/format → explain in plain words why a crisp image is needed and ask.
   - Only an **icon** provided → explain why a full logo is also needed for headers, docs, and previews
     and ask for the logo.
   - Only a **logo** provided (no separate icon) → first ask whether the user already has a separate
     icon. If not:
     - If the logo clearly contains a **distinct, separable symbol/mark**, offer to extract that symbol
       as the icon and show it for explicit approval.
     - If the mark is **merged/intertwined with the wordmark**, ask whether Tailor may generate a
       matching icon or if modifying the identity violates brand guidelines (in which case ask for an
       official icon).
4. **Normalize filenames silently**: rename valid brand assets in `brand/` to Tailor's standard naming
   (`brand/<project-slug>-logo[-light|-dark].<ext>`, `brand/<project-slug>-icon[-light|-dark].<ext>`)
   without requiring the user to pre-name them and without narrating the renaming.
5. **Evaluate light/dark contrast and derived assets**:
   - If the logo and/or icon lacks contrast on light or dark backgrounds, ask whether the user already
     has the complementary theme variant (if yes, guide them to copy it into `brand/`, inspect, and
     normalize). If not, ask whether Tailor may generate the complementary variant or whether that
     violates brand guidelines (such as a strict corporate identity). If not allowed, record
     `brand.themeModes = "single"` so the project stays on the matching single theme without light/dark
     switching until a complete identity exists.
   - If no social sharing image exists yet (`brand/<project-slug>.png`), offer to generate one (phrased
     in plain words for laypersons, such as "an image for sharing links on social media").
   - **Approval for every generated asset**: show any visual asset Tailor generated (extracted/generated
     icon, complementary theme variant, or Open Graph image) and wait for **explicit approval** before
     continuing. Checkpoint pending approval in `checkpoint.json` → `brandApproval`.
   - Report outcomes in plain words (what was prepared for sharing or themes), never narrating renames.
6. Read the brand colors and typefaces and confirm them; record everything in `.tailor/state.json` and
   `design.md` (or `project.md`).

## Creating a brand

Never generate HTML preview pages or full branding decks. Keep exploration lean and generate final
assets only after explicit approval:

### Phase 1 — Logo concept approval (minimal tokens)

The `plan` tier creates the concept, loading `frontend-design`, from the business summary and any
available references:

- **Name** (when not yet chosen): three options, each with its meaning, one recommended. Tailor cannot
  check trademarks or domains: tell the user to check availability before launching.
- **3 simple logo options**: generate only **three lightweight logo image files** in
  `.tailor/session/brand-options/` (clean logo mark + wordmark; no HTML page, no icon/theme/Open Graph
  suite yet). Check them against the generic defaults in `frontend-design`.
- Checkpoint `.tailor/session/checkpoint.json` with `brandApproval` (`phase: "concept"`,
  `approved: false`, option paths) **immediately** and show the 3 logo images to the user.
- Iterate on the chosen option until the user **explicitly approves** it. If the session is interrupted,
  resume directly at the pending approval without regenerating options or asking twice.

### Phase 2 — Final brand assets in `brand/`

Only **after** explicit logo approval in Phase 1:

- **Final logo and icon**: write `brand/<project-slug>-logo[-light|-dark].<ext>` and
  `brand/<project-slug>-icon[-light|-dark].<ext>` (each asset choosing single vs. `-light`/`-dark`
  independently; icon must stay legible at 16 px). Generate only required formats.
- **Open Graph image**: always generate `brand/<project-slug>.png`, even when neither mark needs theme
  variants.
- **Colors and typefaces**: 4–6 named hex values (text colors meeting WCAG AA contrast) and
  open-license fonts (for example SIL OFL), bundled with the project instead of loaded from a
  third-party CDN at runtime.
- Checkpoint `brandApproval` (`phase: "assets"`, `approved: false`, generated asset paths), show the
  generated derived assets directly as images (no HTML), and ask for one quick confirmation before
  continuing to decisions or screens that depend on the brand.
- Once approved, mark `brandApproval.approved = true`, remove `.tailor/session/brand-options/`, and
  record the actual asset paths in `.tailor/state.json` → `brand` and `design.md` → Brand (projects
  without screens: `project.md`). Platform formats (favicon, app icons) are generated in the scaffold
  from the recorded icon path.

## Plan: design direction before code

The `plan` tier loads `frontend-design` and writes, for a new project or a new look:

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
2. The `plan` tier critiques the screenshots against `design.md`, the references and the generic defaults.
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
