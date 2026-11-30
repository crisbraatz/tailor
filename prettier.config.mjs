import astro from "./.tailor/skills/style/astro/formatter.json" with { type: "json" };
import css from "./.tailor/skills/style/native-css/formatter.json" with { type: "json" };
import typescript from "./.tailor/skills/style/typescript/formatter.json" with { type: "json" };

export default {
  ...typescript,
  plugins: astro.plugins,
  overrides: [...astro.overrides, ...css.overrides],
};
