import path from "node:path";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

describe("guide import restrictions", () => {
  it("rejects imports from outside guide-kit and crypto", async () => {
    const eslint = new ESLint({
      overrideConfigFile: path.join(process.cwd(), "eslint.guide-imports.fixture.config.js"),
    });
    const results = await eslint.lintFiles(["src/test/fixtures/forbidden-guide-import.mdx"]);

    expect(results).toHaveLength(1);
    expect(results[0]?.errorCount).toBeGreaterThan(0);
    expect(
      results[0]?.messages.some((message) => message.ruleId === "no-restricted-imports"),
    ).toBe(true);
  });

  it("rejects parent-segment crypto imports", async () => {
    const eslint = new ESLint({
      overrideConfigFile: path.join(process.cwd(), "eslint.guide-imports.fixture.config.js"),
    });
    const results = await eslint.lintFiles([
      "src/test/fixtures/forbidden-guide-parent-import.mdx",
    ]);

    expect(results).toHaveLength(1);
    expect(results[0]?.errorCount).toBeGreaterThan(0);
    expect(
      results[0]?.messages.some((message) => message.ruleId === "no-restricted-imports"),
    ).toBe(true);
  });
});