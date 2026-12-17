---
name: astro-style
description: Format and lint Tailor website Astro components using the project's shared quality checks.
---

# Astro style

Use the Prettier configuration and ESLint component rules described in this folder. Use the configured type checker for Astro component diagnostics. Run the formatting and lint checks with zero warnings.

Keep component imports and data preparation in frontmatter, HTML structure in the template, browser interactions in component scripts, and component rules in scoped style blocks. See [idioms](idioms.md) and [references](references.md).

## References

Astro 7.5.2 and the [pinned tool versions](SOURCE.md). Documentation accessed on 2026-12-17.

- [Astro editor setup](https://docs.astro.build/en/editor-setup/)
- [Astro component structure](https://docs.astro.build/en/basics/astro-components/)
- [Astro TypeScript props](https://docs.astro.build/en/guides/typescript/#component-props)
- [Astro scoped styles](https://docs.astro.build/en/guides/styling/#scoped-styles)
- [Astro documentation implementation](https://github.com/withastro/docs/tree/main/src/components)
- [ESLint plugin for Astro](https://ota-meshi.github.io/eslint-plugin-astro/user-guide/)
