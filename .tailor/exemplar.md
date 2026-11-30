# Project exemplar

The [official website experience](features/official-website.md) is the reference for relationships between routes, localized content, browser interactions, design, and tests.

| Layer                                   | Reference                                                   |
| --------------------------------------- | ----------------------------------------------------------- |
| Localized route                         | [Localized homepage](../src/pages/%5Blocale%5D/index.astro) |
| Locale and platform-independent routing | [Site locale helpers](../src/lib/site.ts)                   |
| Localized feature content               | [Demonstration copy](../src/content/demo.ts)                |
| Browser interaction                     | [Interview demo](../src/components/InterviewDemo.astro)     |
| Shared styling                          | [Site styles](../src/styles/site.css)                       |
| Browser verification                    | [Onboarding tests](../tests/browser/onboarding.spec.ts)     |

Keep product claims tied to the Tailor README on `main`. Use the typed localization, shared design tokens, guarded client-side behavior, and accessibility checks in these files when extending the website.
