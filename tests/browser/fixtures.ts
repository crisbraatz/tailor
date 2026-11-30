import AxeBuilder from "@axe-core/playwright";
import { expect, test as browserTest } from "@playwright/test";

export const test = browserTest.extend<{
  scanAccessibility: () => Promise<void>;
}>({
  scanAccessibility: async ({ page }, use) => {
    await use(async () => {
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(result.violations).toEqual([]);
    });
  },
});
