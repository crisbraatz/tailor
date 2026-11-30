import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  site: "https://crisbraatz.github.io",
  base: "/tailor",
  i18n: {
    defaultLocale: "en",
    locales: ["en", { path: "pt-br", codes: ["pt-BR"] }, "es"],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});
