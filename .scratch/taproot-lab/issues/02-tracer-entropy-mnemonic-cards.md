# 02: Tracer bullet: Random Entropy to the Entropy and Mnemonic Cards

**What to build:** A user opens `/`, gets fresh Random Entropy (128 or 256 bits) and sees Cards 1 (Entropy) and 2 (Mnemonic). This ticket establishes the reusable Card, the Steps/Code expansion and the mechanism that displays real function source, which every later Card reuses. Includes the footer learning-tool line. See `ADR-0001` and the Card Contract in the spec.

**Blocked by:** 01

**Status:** resolved

- [x] Fresh Random Entropy is generated on page load and on demand; the length control switches 128/256
- [x] Card 1 shows hex and bit count; Card 2 shows the words and the word count; each has a copy action
- [x] Each Card is collapsed by default, with one expand control revealing `Steps` and `Code` tabs
- [x] The `Code` tab shows the source of the same function that produces the Card's value
- [x] Each Card has a subtle `Why` link to the relevant concept Guide route
- [x] A small footer line (not a banner) says this is a learning tool, not for real funds
- [x] BIP-39 vectors pass in Vitest
- [x] A Playwright test verifies the Card Contract (max two primary values, collapsed by default)

## Answer

Shipped Cards 1–2 on `/` with random entropy controls (128/256 + regenerate), reusable `PipelineCard` (Steps/Code tabs with `?raw` module sources), `@scure/bip39` wrappers in `src/crypto/`, BIP-39 Vitest vectors, and Playwright card-contract coverage. Footer learning line remains in `AppLayout`.