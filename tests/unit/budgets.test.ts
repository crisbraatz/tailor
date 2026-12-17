import assert from "node:assert/strict";
import { globSync, statSync, readFileSync } from "node:fs";
import { test } from "node:test";

for (const [pattern, limitKiB] of [
  ["dist/**/*.js", 160],
  ["dist/**/*.css", 64],
  ["dist/**/*.html", 1152],
  ["dist/video/*.mp4", 70 * 1024],
  ["dist/video/*.png", 10 * 1024],
] as const) {
  await test(`asset budget for ${pattern}`, () => {
    const files = globSync(pattern);
    assert.ok(files.length > 0, "Build the site first");
    const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
    assert.ok(
      bytes <= limitKiB * 1024,
      `${String(bytes)} bytes exceeds ${String(limitKiB)} KiB`,
    );
  });
}
await test("social card is a 1200 × 630 PNG", () => {
  const image = readFileSync("dist/og-image.png");
  assert.equal(image.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});
