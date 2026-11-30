export const siteLocales = ["en", "pt-BR", "es"] as const;
export type SiteLocale = (typeof siteLocales)[number];
export type PageKind = "home" | "technical";

export const localeNames: Record<SiteLocale, string> = {
  en: "English",
  "pt-BR": "Português (Brasil)",
  es: "Español",
};

export const localeKey = "tailor.locale";
export const themeKey = "tailor.theme";
export type SiteTheme = "light" | "dark";

export function isSiteLocale(value: unknown): value is SiteLocale {
  return siteLocales.some((locale) => locale === value);
}

export function isSiteTheme(value: unknown): value is SiteTheme {
  return value === "light" || value === "dark";
}

export function resolveLocale(
  savedLocale: unknown,
  browserLanguages: readonly string[],
): SiteLocale {
  if (isSiteLocale(savedLocale)) return savedLocale;

  for (const language of browserLanguages) {
    const primaryLanguage = language.toLowerCase().split("-")[0];
    if (primaryLanguage === "en") return "en";
    if (primaryLanguage === "pt") return "pt-BR";
    if (primaryLanguage === "es") return "es";
  }

  return "en";
}

export function publicPath(path = "") {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path}`;
}

export function localPath(locale: SiteLocale, page: PageKind = "home") {
  const prefix = `${locale.toLowerCase()}/`;
  return publicPath(page === "technical" ? `${prefix}docs/` : prefix);
}

export function localizedPaths() {
  return siteLocales.map((locale) => ({
    params: { locale: locale.toLowerCase() },
    props: { locale },
  }));
}
