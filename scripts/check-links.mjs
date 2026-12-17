import { devNull } from "node:os";
import { globSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const links = new Set();
for (const file of globSync("dist/**/*.html")) {
  const html = readFileSync(file, "utf8");
  for (const [, href] of html.matchAll(/\bhref="(https?:\/\/[^"]+)"/g)) {
    const url = new URL(href);
    if (url.origin === "https://crisbraatz.github.io") continue;
    url.hash = "";
    links.add(url.href);
  }
}
if (!links.size) throw new Error("Build the website before checking links.");
for (const link of links) {
  try {
    execFileSync("curl", [
      "--silent",
      "--show-error",
      "--fail",
      "--location",
      "--proto",
      "=https",
      "--max-time",
      "20",
      "--retry",
      "2",
      "--output",
      devNull,
      link,
    ]);
  } catch {
    console.error("Could not verify", link);
    process.exitCode = 1;
  }
}
console.log("External links checked", links.size);
