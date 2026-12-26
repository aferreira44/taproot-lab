import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import * as mdx from "eslint-plugin-mdx";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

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

export default tseslint.config(
  {
    ignores: [
      ".worktrees/**",
      "dist",
      "coverage",
      "playwright-report",
      "test-results",
      "guides/__fixtures__/**",
      "src/test/fixtures/**",
    ],
  },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      prettier,
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
  {
    ...mdx.flat,
    files: ["guides/**/*.mdx"],
    rules: {
      ...mdx.flat.rules,
      "no-restricted-imports": guideImportRestriction,
    },
  },
);
