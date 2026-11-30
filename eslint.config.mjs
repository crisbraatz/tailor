import { defineConfig, globalIgnores } from "eslint/config";
import astro from "./.tailor/skills/style/astro/analyzers.mjs";
import typescript from "./.tailor/skills/style/typescript/analyzers.mjs";

export default defineConfig(
  globalIgnores([".astro/", "dist/", ".tailor/session/", ".tailor/skills/"]),
  ...astro,
  typescript,
);
