import { defineConfig, globalIgnores } from "eslint/config";
import astro from "./.tailor/skills/style/astro/analyzers.mjs";
import typescript from "./.tailor/skills/style/typescript/analyzers.mjs";

export default defineConfig(
  globalIgnores([".astro/", "dist/", ".tailor/session/", ".tailor/skills/"]),
  {
    files: ["**/*.mjs"],
    rules: {
      "no-unused-vars": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-constant-condition": "error",
      "no-unsafe-finally": "error",
      "no-fallthrough": "error",
    },
  },
  ...astro,
  typescript,
);
