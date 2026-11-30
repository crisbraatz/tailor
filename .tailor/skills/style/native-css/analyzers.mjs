export default {
  extends: ["stylelint-config-standard"],
  defaultSeverity: "error",
  overrides: [{ files: ["**/*.astro"], customSyntax: "postcss-html" }],
};
