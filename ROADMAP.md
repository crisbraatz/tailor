# Tailor roadmap

This roadmap covers the Tailor tool on `main`. The website has a separate backlog on `gh-pages`.
See the [changelog](CHANGELOG.md) for past releases.

## Planned

No items are scheduled yet.

## Under consideration

### One required verification result per integration target

Expose one stable result, named `verify` where the provider supports named checks.
Let each project choose the work behind it based on its languages, platforms, product
and delivery risks. A single job can report directly. Parallel or conditional pipelines
must combine all planned results and retain individual diagnostics.

- Require every planned check to pass. Accept a skipped check only when the plan
  explicitly excludes it. A missing plan, missing result, failure or cancellation must
  prevent success. Avoid ambiguous check names across workflows on the same target.
- Map the result to the host's native merge controls. Where custom required checks
  are unavailable, use the provider's successful-pipeline policy or document the
  local verification command and the limits of enforcement.
- For existing projects, run the new check on a proposed change and verify its source
  before replacing existing requirements. Preserve unrelated protections, document
  the previous policy for rollback and verify the effective rules after migration.
- Test a single job, a dynamic matrix, multiple integration targets and a local-only
  repository across different providers. Keep publication approvals independent.

#### Stable workflow names

Use short, lowercase names for workflow roles where the provider supports them.
Use `ci` for validation, `release` for publishing a version and `deploy` for deployment.
Prefix roles with a target name when multiple products share a repository, such as
`website-ci` and `website-deploy`. Keep the required result independent of the workflow
name. Check name-based triggers, badges, integrations and documentation when renaming.

#### Version selection and publication

Keep the decision process in Tailor Core. Every release entry point should load
the same guidance for discovering the baseline, assessing changes, recommending a
version and requesting confirmation. It must also work without `docs/repository.md`.

- Project memory and repository guides supply product-specific facts such as tag
  prefixes, integration branches, destinations, approval policies and recovery steps.
  Do not copy the agent's decision procedure into generated project files.
- CI independently enforces deterministic checks against the actual tag, revision
  and destination. Keep those checks effective when a release starts outside Tailor.
- Test new and adopted projects with and without repository guides. Verify that
  regenerating a guide preserves local policies without duplicating Core instructions.

- Identify the product, release channel, version scheme, tag prefix and integration
  branch before selecting a baseline. Keep independent products and channels separate.
- For stable Semantic Versioning releases, compare valid versions numerically. Check
  the latest published version against remote tags and the destination registry.
  Flag unpublished tags, conflicting records or an unreachable baseline for review.
  Never choose by creation date alone or silently invent a first version.
- Review the changes since that baseline. Suggest a major bump for breaking changes,
  minor for compatible features or patch for compatible fixes. Explain the evidence,
  respect pre-1.0 conventions and ask when the impact is unclear. Allow no release.
- Show the current and proposed versions for confirmation before creating a tag.
  Recheck the baseline and destination immediately before publication. Reject duplicate
  or stale versions and validate the exact revision, branch ancestry, release notes
  and package metadata where applicable. Publish only after all required checks pass.
- Support equivalent provider-native triggers and approvals. Keep continuous deployments
  independent of versioned releases. Test first releases, concurrent releases, retries,
  multiple tag prefixes, prereleases and non-versioned projects.

### Customizable repository file templates

Provide English defaults and an applicability checklist for new and adopted projects.
Cover README, changelog, roadmap, license, third-party notices, contribution, conduct,
support, security, accessibility, governance, maintainers, ownership, funding, citation,
issue forms, pull or merge request templates, discussion templates, release notes,
repository policy, deployment guides, editor settings, ignore and attributes files,
dependency automation and CI configuration. Map paths to the host and product type.

- Start with minimal usable defaults. Adapt commands, audiences, support channels,
  language, ownership and verification steps to the actual project.
- Preserve existing content and recorded opt-outs. Show proposed changes before
  replacing custom files. Ask before choosing license terms or making commitments.
- Keep optional files opt-in. Check links, placeholders, provider discovery paths,
  accessibility and consistency across files. Test both fresh and adopted projects.

[Open a feature request](https://github.com/crisbraatz/tailor/issues/new?template=feature_request.md)
to suggest an improvement.
