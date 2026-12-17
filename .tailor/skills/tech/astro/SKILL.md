---
name: astro
description: Build and maintain the Tailor website with Astro 7.5 static output, localized routes, and isolated browser scripts.
---

# Astro

- Use Astro 7.5.2 in static output mode. Generate localized pages at build time and use layouts and components to share structure between locales.
- Use Astro's i18n routing helpers for links between supported locales. Keep the root entry separate from the localized pages. Detect browser preferences on that entry page and use English as the fallback. Preserve direct links to localized pages.
- Account for the configured GitHub Pages base path in internal URLs and asset references. Check the generated static output under that base before publishing.
- Keep browser-only code in component scripts. Use scripts for the demo and preference controls while keeping instructional content in prerendered HTML.
- Use Astro's scoped styles for component rules and shared CSS custom properties for site theme values.
- Verify Astro component diagnostics and the production build before saving.

## References

- [Astro 7.5.2](https://github.com/withastro/astro/releases/tag/astro%407.5.2)
- [Localized routing](https://docs.astro.build/en/guides/internationalization/)
- [Scripts and event handling](https://docs.astro.build/en/guides/client-side-scripts/)
- [Scoped styles](https://docs.astro.build/en/guides/styling/#scoped-styles)
- [Deploying to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)

Documentation accessed on 2026-12-17.
