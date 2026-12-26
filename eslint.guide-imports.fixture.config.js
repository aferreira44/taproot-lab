import * as mdx from "eslint-plugin-mdx";

const guideImportRestriction = [
  "error",
  {
    patterns: [
      {
        regex: String.raw`^(?!guide-kit(?:$|/)|crypto(?:$|/)).+`,
        message: "Guides may only import from guide-kit and crypto (ADR-0003).",
      },
      {
        regex: String.raw`\.\./`,
        message: "Parent-segment imports are not allowed in guides.",
      },
    ],
  },
];

export default [
  {
    ...mdx.flat,
    files: ["src/test/fixtures/forbidden-guide-import.mdx", "src/test/fixtures/forbidden-guide-parent-import.mdx"],
    rules: {
      ...mdx.flat.rules,
      "no-restricted-imports": guideImportRestriction,
    },
  },
];