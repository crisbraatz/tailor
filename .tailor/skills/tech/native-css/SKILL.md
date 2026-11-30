---
name: native-css
description: Implement Tailor website theme tokens, component styles, and accessible motion in standard CSS.
---

# Native CSS

- Define semantic custom properties for text, surfaces, borders, and accents. Share property names across light and dark themes and select the theme by changing the active values.
- Declare the active color scheme so browser-provided controls match the site. Check legibility and focus visibility in both themes.
- Put rules specific to an Astro component in its scoped stylesheet. Reserve global CSS for tokens, base document styles, and explicitly shared patterns.
- Use a CSS transition when an existing component changes visual state. Connect motion to an action or state change and keep controls usable during the transition.
- Honor prefers-reduced-motion on the locale entry page and in the demo. Preserve visible feedback when motion is reduced.

## References

- [CSS Custom Properties, Level 1](https://www.w3.org/TR/css-variables-1/)
- [CSS Color Adjustment, Level 1](https://www.w3.org/TR/css-color-adjust-1/)
- [CSS Transitions, Level 1](https://www.w3.org/TR/css-transitions-1/)
- [Media Queries, Level 5](https://www.w3.org/TR/mediaqueries-5/)
