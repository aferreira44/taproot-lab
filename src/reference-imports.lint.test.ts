import path from "node:path";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

describe("portable MDX import restrictions", () => {
  const config = path.join(
    process.cwd(),
    "eslint.reference-imports.fixture.config.js",
  );

  it("rejects imports from outside reference-kit and crypto in guides", async () => {
    const eslint = new ESLint({ overrideConfigFile: config });
    const results = await eslint.lintFiles([
      "src/test/fixtures/forbidden-guide-import.mdx",
    ]);

    expect(results).toHaveLength(1);
    expect(results[0]?.errorCount).toBeGreaterThan(0);
    expect(
      results[0]?.messages.some(
        (message) => message.ruleId === "no-restricted-imports",
      ),
    ).toBe(true);
  });

  it("rejects imports from outside reference-kit and crypto in reference pages", async () => {
    const eslint = new ESLint({ overrideConfigFile: config });
    const results = await eslint.lintFiles([
      "src/test/fixtures/forbidden-reference-import.mdx",
    ]);

    expect(results).toHaveLength(1);
    expect(results[0]?.errorCount).toBeGreaterThan(0);
    expect(
      results[0]?.messages.some(
        (message) => message.ruleId === "no-restricted-imports",
      ),
    ).toBe(true);
  });

  it("rejects parent-segment crypto imports", async () => {
    const eslint = new ESLint({ overrideConfigFile: config });
    const results = await eslint.lintFiles([
      "src/test/fixtures/forbidden-guide-parent-import.mdx",
    ]);

    expect(results).toHaveLength(1);
    expect(results[0]?.errorCount).toBeGreaterThan(0);
    expect(
      results[0]?.messages.some(
        (message) => message.ruleId === "no-restricted-imports",
      ),
    ).toBe(true);
  });
});
