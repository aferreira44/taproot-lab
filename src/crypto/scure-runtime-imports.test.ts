import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../..");
const SCAN_DIRS = ["crypto", "src", "reference", "reference-kit"];

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else if (/\.(ts|tsx|mdx|js)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

describe("@scure runtime imports", () => {
  it("imports only the BIP-39 English wordlist from @scure in production sources", () => {
    const violations: string[] = [];
    for (const dir of SCAN_DIRS) {
      for (const file of walk(path.join(ROOT, dir))) {
        if (file.includes(".test.") || file.includes(".spec.")) continue;
        const text = readFileSync(file, "utf8");
        const imports = [...text.matchAll(/from\s+["'](@scure\/[^"']+)["']/g)];
        for (const match of imports) {
          const spec = match[1]!;
          if (
            spec !== "@scure/bip39/wordlists/english.js" &&
            spec !== "@scure/bip39/wordlists/english"
          ) {
            violations.push(`${path.relative(ROOT, file)}: ${spec}`);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
