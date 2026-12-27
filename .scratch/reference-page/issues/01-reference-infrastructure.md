# 01: Reference infrastructure (`reference-kit`, `/reference`, anchors)

**What to build:** A `/reference` page with an index, six empty Card sections, the example notice and deep-link anchors, built on a renamed `reference-kit`. The old `/guide/*` routes keep working until ticket 09. See `ADR-0003` and the Reference section of the spec.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] `guide-kit/` is renamed `reference-kit/`; `<Callout>`, `<RunnableCode>` and `<TestVector>` keep working and still have no dependency on app state or app components
- [x] The ESLint `no-restricted-imports` rule, its fixtures and the lint test are renamed for `reference-kit`, and the rule also covers `/reference` pages; a test proves it rejects a forbidden import
- [x] `docs/adr/0003` is renamed to `0003-reference-kit-portability-boundary.md` and reworded for Reference pages
- [x] `<TestVector>` renders a value computed from `crypto/` and fails the Vitest run when it no longer matches
- [x] `/reference` renders as an MDX route with the overview area, an index linking to the six Card sections and the notice that every value comes from a public test vector and must never be used for real funds
- [x] Anchors `#entropy`, `#mnemonic`, `#seed`, `#account-key`, `#address`, `#descriptor` exist; a subsection can be deep-linked and is briefly highlighted on arrival
- [x] A Playwright test checks help-link integrity: every help link in the app resolves to an existing anchor in `/reference`; later tickets extend its coverage
- [x] Layout is adapted from the guide mockups in `references/`, keeping their visual base and adjusting details for a single page with an index
- [x] `routes.ts`, the PWA precache and the existing e2e suites include `/reference`