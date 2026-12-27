import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DIST_DIR = path.resolve(__dirname, "../../dist");

function walkFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

describe("production bundle @scure usage", () => {
  it("does not ship @scure/bip32 or BIP-39 logic, only the English wordlist data", () => {
    const files = walkFiles(DIST_DIR).filter((file) =>
      /\.(js|html)$/i.test(file),
    );
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const file of files) {
      const rel = path.relative(DIST_DIR, file);
      const text = readFileSync(file, "utf8");
      if (text.includes("@scure/bip32")) {
        violations.push(`${rel}: contains @scure/bip32`);
      }
      if (text.includes("mnemonicToSeedSync")) {
        violations.push(`${rel}: contains @scure/bip39 logic`);
      }
      const scureBip39 = [...text.matchAll(/@scure\/bip39[^"'\\\s]*/g)].map(
        (match) => match[0],
      );
      for (const spec of scureBip39) {
        if (!spec.includes("wordlists/english")) {
          violations.push(`${rel}: unexpected @scure/bip39 import ${spec}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
