import * as mdx from "eslint-plugin-mdx";

const guideImportRestriction = [
  "error",
  {
    patterns: [
      {
        regex: String.raw`^(?!guide-kit(?:$|/)|crypto(?:$|/)).+`,
        message: "Guides may only import from guide-kit and crypto (ADR-0003).",
      },
    ],
  },
];

export default [
  {
    ...mdx.flat,
    files: ["src/test/fixtures/forbidden-guide-import.mdx"],
    rules: {
      ...mdx.flat.rules,
      "no-restricted-imports": guideImportRestriction,
    },
  },
];