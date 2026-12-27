import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC_ROOT = path.resolve(__dirname, "..");

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const base = path.basename(full);
    if (
      base === "node_modules" ||
      base === "test" ||
      base.endsWith(".test.ts")
    ) {
      continue;
    }
    if (statSync(full).isDirectory()) {
      walkSourceFiles(full, acc);
    } else if (/\.(ts|tsx)$/.test(full)) {
      acc.push(full);
    }
  }
  return acc;
}

describe("client-only security boundary (source)", () => {
  it("does not use localStorage or document.cookie in application code", () => {
    const files = walkSourceFiles(SRC_ROOT);
    const forbidden = /\b(localStorage|sessionStorage|document\.cookie)\b/;

    const hits: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      if (forbidden.test(text)) {
        hits.push(path.relative(SRC_ROOT, file));
      }
    }

    expect(hits).toEqual([]);
  });
});
