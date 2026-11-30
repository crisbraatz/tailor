import astro from "eslint-plugin-astro";
import typescript from "typescript-eslint";

export default [
  ...astro.configs.recommended,
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { parser: typescript.parser } },
    rules: { "astro/no-set-html-directive": "error" },
  },
];
