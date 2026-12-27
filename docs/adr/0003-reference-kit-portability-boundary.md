# Reference and build pages import only from reference-kit and crypto/

Reference pages and legacy guide MDX import only from `reference-kit/` (self-contained components such as `<Callout>`, `<RunnableCode>`, `<TestVector>`, `<ReferenceSection>`) and from `crypto/`. An ESLint `no-restricted-imports` rule enforces this, so those pages can never depend on app state or app components.

## Consequences

Portable content means copying its MDX, `reference-kit/` and `crypto/`. Anything a page needs from the app must first be extracted into one of those two folders.
