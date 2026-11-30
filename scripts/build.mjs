import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const astro = fileURLToPath(
  new URL("./bin/astro.mjs", import.meta.resolve("astro/package.json")),
);
const result = spawnSync(
  process.execPath,
  ["--throw-deprecation", astro, "build"],
  {
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1", ASTRO_TELEMETRY_DISABLED: "1" },
  },
);

if (result.error) throw result.error;

process.stdout.write(result.stdout);
process.stderr.write(result.stderr);

const diagnostics = result.stdout + result.stderr;
const hasWarnings =
  /\[warn\]|\bwarning(?:\s*(?::|\[)|\s+in\b)|^\s*\(!\)/im.test(diagnostics);

if (hasWarnings) {
  process.stderr.write("Astro build emitted warnings.\n");
}

process.exitCode = result.status || (result.signal || hasWarnings ? 1 : 0);
