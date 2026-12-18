# Local catalog for level 2 technology skills

A reusable machine-local catalog keeps vetted, open-license technology skills ready across projects so
Tailor does not re-read documentation or regenerate identical guidance (for example Astro, Angular, or
.NET) in every repository.

## Location and boundaries

- **Opt-in preference**: controlled by `$TAILOR_HOME/preferences.json` → `skillCatalog` (`true` or
  `false`, asked once on the first project or first project after upgrading; see
  [interventions.md](interventions.md)). When `skillCatalog` is `false`, Tailor does not read or write
  this directory.
- **Path**: `$TAILOR_HOME/skill-catalog/` (default `~/.tailor/skill-catalog/`; Windows:
  `%USERPROFILE%\.tailor\skill-catalog\`).
- **Survives updates**: lives outside `$TAILOR_HOME/app/`, so Tailor's automatic updates replace `app/`
  without deleting the catalog.
- **Never committed to Tailor**: nothing from `$TAILOR_HOME/skill-catalog/` is ever written into the
  Tailor repository.
- **Projects remain self-contained**: every project still commits its own approved, pinned copy in
  `.tailor/skills/tech/<name>/` with `SOURCE.md` (and `## References` when generated).

## What belongs in the catalog (and what is excluded)

**Allowed:**
- Vetted **technology** skills (official upstream skills or doc-generated technology skills) with an
  **open, redistributable license** (`MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`,
  `CC-BY-4.0`, `CC-BY-SA-4.0`, `MPL-2.0`, `Unlicense`, `0BSD`).

**Strictly excluded (never stored in the catalog):**
- **Project style skills** (`.tailor/skills/style/`, formatter/analyzer configs, project `idioms.md`).
- **Project business skills** (`.tailor/skills/business/`).
- **Skills without an open license** (proprietary, restricted, or unspecified license). Same-machine
  exports (for example Apple Xcode skills) continue to be referenced in `.tailor/skills/references.json`
  and exported locally into `.tailor/skills/local/` on each machine.
- **Secrets, credentials, tokens, `.env` files, or private keys**.
- **Hidden files or unvetted executables/binaries**.

## Entry identity and layout

Each entry is keyed by normalized `<owner>/<technology>/<version-line>` so multiple supported versions
coexist without overwriting older pins (for example `withastro/astro/4.x` alongside `withastro/astro/5.x`):

```text
$TAILOR_HOME/skill-catalog/
  entries/
    <owner>/<technology>/<version-line>/
      entry.json
      skill/
        SKILL.md
        SOURCE.md
        LICENSE            # when upstream open-licensed skill
        ...
  .locks/                  # transient per-entry locks for atomic updates
  .staging/                # transient staging directories
```

### `entry.json` (`schemaVersion: 1`)

| Field | Meaning |
|---|---|
| `schemaVersion` | Always `1`. |
| `owner` | Technology owner slug (for example `withastro`, `microsoft`, `google`). |
| `technology` | Technology slug (for example `astro`, `dotnet`, `angular`). |
| `versionLine` | Compatible version or release line (for example `5.x`, `4.x`, `9.0`). |
| `compatibleVersions` | SemVer/version range covered by this entry (for example `>=5.0.0 <6.0.0`). |
| `sourceUrl` | Official repository or official documentation URL. |
| `revision` | Pinned upstream commit SHA, release tag, or official documentation version. |
| `skillFormat` | Skill layout version (`agent-skill-v1`). |
| `license` | Verified open license SPDX identifier. |
| `generated` | `true` if generated from official documentation; `false` if copied from an official upstream skill. |
| `generatedFrom` | `null` for upstream skills; `{ "url": "...", "docVersion": "..." }` when generated. |
| `lastVerifiedAt` | ISO-8601 UTC timestamp (`YYYY-MM-DDTHH:MM:SSZ`) of the last vetting or upstream freshness check. |
| `freshnessDays` | Freshness window in days (default `30`). |
| `integrity` | `{ "algorithm": "sha256", "files": { "<relpath>": "<hex>", ... } }` covering every file in `skill/`. |

## Resolution, freshness, and offline behavior

Run `node "<selected snapshot>/core/skill-catalog.mjs" <command>` on all platforms.
Use `put`, `resolve`, `copy`, `touch` or `list`. Follow these steps whenever a command needs a level 2 technology skill:

1. **Resolve from the catalog first** before reading or generating from documentation:
   - Look up `<owner>/<technology>/<version-line>` and verify `entry.json` and every SHA-256 hash under
     `skill/`.
   - **Corrupted or tampered entry** (missing metadata or hash mismatch) → treat as a **miss**; never
     copy corrupted files into a project.
2. **Fresh compatible hit (`age <= 30 days`)**:
   - Present the skill to the user for explicit project approval (per [skills.md](skills.md)), noting in
     plain words that a verified local copy already exists so it does not need to be regenerated.
   - On approval, copy `skill/` into `.tailor/skills/tech/<name>/` preserving `SOURCE.md` (and
     `## References` when generated). No network call or second generation runs.
3. **Stale compatible hit (`age > 30 days`)** or explicit refresh (`tailor-update-skills`, `tailor-update-stack`):
   - Check the pinned official source with minimal traffic (for example `git ls-remote` for a repo pin,
     or checking only the official release/docs version header).
   - **Upstream unchanged and still compatible** → atomically refresh `lastVerifiedAt` (`touch`) and
     reuse the entry without re-generating.
   - **Upstream changed or new compatible revision** → vet the full updated folder per
     [skills.md](skills.md), atomically store the updated entry in the catalog (`put`), and present it
     for project approval. Keep older supported `<version-line>` folders intact so existing projects
     pinned to them stay valid.
   - **Offline or official source unreachable** → if SHA-256 integrity passes, continue safely offline
     using the verified local pin and **disclose freshness uncertainty** to the user in plain words
     (including the `lastVerifiedAt` date so they know upstream updates could not be checked).
4. **Catalog miss**:
   - Find the official skill or fetch and read the live official documentation for the exact latest
     LTS/STS release (never generate from model memory) per [skills.md](skills.md), vet the full folder,
     record `SOURCE.md` and (when generated) `## References` with exact URLs, doc version, and access
     date, atomically store it in `$TAILOR_HOME/skill-catalog/` (`put`) when it qualifies as an
     open-licensed technology skill, and copy it into `.tailor/skills/tech/<name>/` after explicit user
     approval.

## Atomic updates across concurrent sessions

Concurrent Tailor sessions (for example two terminals or worktrees) may read and update the catalog at
the same time:

- Serialize catalog operations under a shared lock. Recover dead owners by their unique
  token. Treat live or uncertain owners as busy. Never remove another process's token.
- Stage replacements beside the target on its own volume. Recover interrupted swaps
  before the next access. Copy only into `.tailor/skills/tech/<skill>`. The entire
  generated skill is managed and can be replaced.
- Store only vetted, non-executable text content. Keep scripts and binaries outside
  the shared catalog. Source URLs must use HTTPS without embedded credentials.
