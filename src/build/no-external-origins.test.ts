import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DIST_DIR = path.resolve(__dirname, "../../dist");

/** Origins that must never appear in the shipped bundle (fonts, CDNs, APIs). */
const FORBIDDEN_ORIGIN_SNIPPETS = [
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "cdn.jsdelivr.net",
  "unpkg.com",
  "esm.sh",
  "google-analytics.com",
  "googletagmanager.com",
];

const ABSOLUTE_URL = /https?:\/\/[^\s"'`)<>]+/g;

function walkFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

describe("build output has no external origins", () => {
  it("does not ship remote fonts, scripts, or other forbidden origins", () => {
    const files = walkFiles(DIST_DIR).filter((file) =>
      /\.(html|js|css|json|webmanifest|svg)$/i.test(file),
    );

    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const file of files) {
      const rel = path.relative(DIST_DIR, file);
      const text = readFileSync(file, "utf8");

      for (const forbidden of FORBIDDEN_ORIGIN_SNIPPETS) {
        if (text.includes(forbidden)) {
          violations.push(`${rel}: contains ${forbidden}`);
        }
      }

      if (rel === "index.html") {
        const externalAttrs = [
          ...text.matchAll(/\b(?:src|href)=["']https?:\/\//gi),
        ];
        for (const match of externalAttrs) {
          violations.push(`${rel}: ${match[0]}`);
        }
      }

      if (rel.endsWith(".css")) {
        const remoteUrls = [...text.matchAll(/url\(\s*["']?https?:\/\//gi)];
        for (const match of remoteUrls) {
          violations.push(`${rel}: ${match[0]}`);
        }
      }

      if (rel.endsWith(".webmanifest")) {
        const manifest = JSON.parse(text) as { icons?: { src: string }[] };
        for (const icon of manifest.icons ?? []) {
          if (ABSOLUTE_URL.test(icon.src)) {
            violations.push(`${rel}: absolute icon src ${icon.src}`);
          }
          ABSOLUTE_URL.lastIndex = 0;
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
