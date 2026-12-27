# 01: Shared CI route list and route-loading smoke test

**What to build:** A single shared list of the public routes audited in CI, covering `/`, `/reference`, and `/reference/build/*`, plus a Playwright smoke test that loads every registered route and confirms the expected page renders.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] A shared CI routes module exports the public routes: `/`, `/reference`, `/reference/build/bip32`, `/reference/build/bech32m`, `/reference/build/taproot-tweak`, `/reference/build/descriptor-checksum`
- [x] A comment documents that new public routes must be registered there
- [x] A Playwright smoke test iterates the shared route list and asserts each route loads its rendered page
- [x] A mistyped or stale route entry fails the smoke test with a clear route name in the failure output
- [x] The test suite passes locally and in CI