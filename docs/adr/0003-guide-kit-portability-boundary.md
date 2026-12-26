# Guides import only from guide-kit and crypto/

Guides are MDX and are meant to move to Academy later. They may import only from `guide-kit/` (self-contained components such as `<Callout>`, `<RunnableCode>`, `<TestVector>`) and from `crypto/`. An ESLint `no-restricted-imports` rule enforces this, so a guide can never depend on app state or app components.

## Consequences

Moving a guide means copying its MDX, `guide-kit/` and `crypto/`. Anything a guide needs from the app must first be extracted into one of those two folders.
