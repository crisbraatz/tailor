# Audience-first READMEs

A project's `README.md` speaks to the people who actually read the repository, not to Tailor's internal
scaffold mechanics. Tailor fits the README to the reader and keeps it honest at every stage of the
project.

## 1. Derive the reader, goal, and first action

Determine `readmeAudience` from the answers already confirmed during the interview (`profile`, business
audience, product purpose, platforms, license, and delivery):

| `readmeAudience` | Primary reader | Lead with |
|---|---|---|
| `end-user` | Customer or person using the product directly | Product outcome in plain words, current availability, install or access, and first use |
| `developer` | Consumer of an API, SDK, or library | What problem the library/API solves, verified installation or usage example, and API reference pointers |
| `operator` | Team member running, configuring, or deploying an internal service | What the service does, current status, how to run or operate it, and links to deploy/operations guides |
| `contributor` | Internal or project maintainer working on the repository | Purpose of the repository, local setup and verification commands, and links to architecture/contribution guides |

- **Interviewee `profile` vs. `readmeAudience`**: the user's `profile` (`layperson` or `professional`)
  shapes how Tailor explains decisions *to them* in conversation. `readmeAudience` shapes how
  `README.md` addresses *its actual reader*.
- **No unnecessary questions**: derive `readmeAudience` automatically whenever the interview answers
  make it clear. Ask **one focused follow-up question** (adapted to `profile`, phrased in outcomes
  rather than filenames) only when the README's primary reader remains ambiguous.
- Record `readmeAudience` in `.tailor/state.json` (additive optional field under `schemaVersion: 1`;
  older projects default to `"unknown"` and ask only if updating `README.md` and the audience cannot be
  derived from `.tailor/project.md`; see [migrations.md](migrations.md#additive-state-evolution-same-schemaversion)).
  Users can change `readmeAudience` anytime through `tailor-preferences`.

## 2. Lifecycle: scaffold, features, and adoption

- **At scaffold (`tailor-new-project`)**:
  - Give the primary reader a clear product or library description, **current availability** (honest
    status — for example in development / initial scaffold, not yet released), and a **verified next
    action** using commands Tailor actually ran and saw succeed.
  - Keep **planned or future capabilities visibly separate** from what exists today (for example under
    a short "Status" or "Planned" note) so readers never mistake unbuilt features for working ones.
  - When `.tailor/state.json` → `brand` records logo paths, reference those actual recorded paths in
    `README.md` (`<picture>` with `prefers-color-scheme: dark` when light/dark variants exist, or a
    single `<img>` when a single logo is recorded; see [design.md](design.md)).
  - Link out to separate guides (`CONTRIBUTING.md`, `docs/deploy.md`, `docs/repository.md`,
    `SECURITY.md`, `SUPPORT.md`, `CHANGELOG.md`) instead of mixing maintainer or operations details
    into the main user flow. Only link files that actually exist in the repository.
- **When the first feature lands (`tailor-add-feature`) and on subsequent user-visible changes or
  removals (`tailor-add-feature`, `tailor-change-feature`, `tailor-remove-feature`)**:
  - Refresh installation, quickstart, verified examples, and capability claims that changed so the
    README matches what the product actually delivers now.
  - Move delivered capabilities out of any planned/future section.
  - **Never make a published-release claim before a release exists**: do not add a release badge,
    release download command, or package-registry install snippet for an unpublished release or tag.
  - **Keep `README.md` evergreen**: keep version-specific migration or upgrade notes in `CHANGELOG.md`
    (Keep a Changelog format) and release notes rather than accumulating version notices in `README.md`
    ([git.md](git.md#tags-changelogs-and-releases)).
- **On adoption (`tailor-adopt-project`)**:
  - Inspect the existing `README.md` and **preserve useful wording, tone, and structure** rather than
    overwriting it from scratch.
  - Update only inaccurate, outdated, or missing sections (such as broken links or stale instructions),
    confirming with the user when intent is unclear.

## 3. Open-source badges (order and honesty)

For open-source projects, include badges only when they are relevant and backed by an authoritative
source. Omit unavailable badges completely rather than showing placeholders or broken shields. For
private or internal repositories, omit public open-source badges unless the owner explicitly wants a
supported internal status badge.

Use this fixed relative order whenever multiple badges apply:

1. **License** — link to the repository's `LICENSE` file.
2. **CI** — link to the authoritative CI workflow/pipeline status (omit for local-only repositories or
   unverified/unknown hosts).
3. **Release / Version** — link to the authoritative release page or published package version (omit
   until an actual release tag or published package exists).
4. **Ecosystem signals** — platforms, published package registry, or configured coverage (omit any
   signal that is not actually published or configured).

## 4. Verification before saving

Before committing any `README.md` change:

- Verify every command or example shown in `README.md` actually works in the current repository.
- Verify every relative link points to an existing file in the repository.
- Verify no published-release claim or release badge appears unless a release actually exists.
- Verify open-source badges follow the relative order **License → CI → Release/Version → Ecosystem**.
