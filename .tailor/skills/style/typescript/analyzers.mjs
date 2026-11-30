import typescript from "typescript-eslint";

export default {
  files: ["**/*.{ts,mts,cts}"],
  extends: [
    ...typescript.configs.strictTypeChecked,
    ...typescript.configs.stylisticTypeChecked,
  ],
  languageOptions: {
    parserOptions: { projectService: true },
  },
  rules: {
    "@typescript-eslint/consistent-type-imports": "error",
  },
};
