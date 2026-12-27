import * as mdx from "eslint-plugin-mdx";

const portableMdxImportRestriction = [
  "error",
  {
    patterns: [
      {
        regex: String.raw`^(?!reference-kit(?:$|/)|crypto(?:$|/)).+`,
        message:
          "Guides and Reference pages may only import from reference-kit and crypto (ADR-0003).",
      },
      {
        regex: String.raw`\.\./`,
        message: "Parent-segment imports are not allowed in portable MDX.",
      },
    ],
  },
];

export default [
  {
    ...mdx.flat,
    files: ["**/*.mdx"],
    rules: {
      ...mdx.flat.rules,
      "no-restricted-imports": portableMdxImportRestriction,
    },
  },
];
