import assert from "node:assert/strict";
import { test } from "node:test";
import { detectPlatform } from "../../src/lib/platform.ts";
import { resolveLocale } from "../../src/lib/site.ts";

await test("an explicitly saved supported locale wins over system preferences", () => {
  assert.equal(resolveLocale("pt-BR", ["es-MX", "en-US"]), "pt-BR");
});

await test("negotiation follows browser preference order and supported language families", () => {
  assert.equal(resolveLocale("invalid", ["fr-FR", "es-AR", "pt-BR"]), "es");
  assert.equal(resolveLocale(null, ["pt-PT"]), "pt-BR");
  assert.equal(resolveLocale(null, ["en-GB", "es-ES"]), "en");
  assert.equal(resolveLocale(null, []), "en");
});

await test("desktop platforms select the matching installer; unknown or mobile devices require a choice", () => {
  assert.equal(detectPlatform("MacIntel", "Macintosh"), "macos");
  assert.equal(detectPlatform("Linux x86_64", "X11"), "linux");
  assert.equal(detectPlatform("Win32", "Windows NT"), "windows");
  assert.equal(detectPlatform("Linux", "Android"), null);
  assert.equal(detectPlatform("iPhone", "iPhone OS"), null);
  assert.equal(detectPlatform("", ""), null);
});
