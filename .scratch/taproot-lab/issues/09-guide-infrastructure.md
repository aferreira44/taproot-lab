# 09: Guide infrastructure

**What to build:** Authors can write a Guide in MDX using a small self-contained `guide-kit`, with a lint rule keeping Guides portable to Academy. A single working demo page proves it end to end. See `ADR-0003`.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] MDX pages render as routes
- [ ] `guide-kit` provides `<Callout>`, `<RunnableCode>` and `<TestVector>`, with no dependency on app state or app components
- [ ] An ESLint `no-restricted-imports` rule fails when a Guide imports from anywhere other than `guide-kit` and the shared crypto code
- [ ] A demo Guide page exercises each component, and a test proves the lint rule rejects a forbidden import
