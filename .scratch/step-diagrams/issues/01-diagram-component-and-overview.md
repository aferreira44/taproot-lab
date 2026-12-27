# 01: Box diagram component and Reference pipeline overview

**What to build:** A shared box-diagram component in `reference-kit/` that draws value, operation and source boxes joined by arrows, and the first place it is used: the Pipeline overview on `/reference`, showing the six Cards with Address and Descriptor both branching from the Account Key. See the spec for box kinds, layout, long values, sensitive values and accessibility.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The component renders from plain data (boxes with a kind, arrows, groups feeding one operation) and is exported from the kit; it imports nothing from the app, and the Reference import-boundary lint test still passes
- [x] Value, operation and source boxes are distinguishable without relying on colour alone
- [x] Wide screens flow left to right and narrow screens top to bottom, with no horizontal page overflow at 320 px, in light and dark
- [x] Long values truncate in the middle with Expand and Copy; a sensitive box stays hidden until Reveal
- [x] Each diagram has an ordered text alternative listing the boxes and the arrows between them
- [x] The `/reference` overview shows Address and Descriptor both coming from the Account Key
- [x] Vitest tests on the component assert visible output (text alternative order, kinds, truncate/expand, hidden until Reveal)
- [x] An E2E test confirms the overview renders and offline/no-persistence tests still pass