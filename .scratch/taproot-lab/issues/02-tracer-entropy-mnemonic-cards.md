# 02: Tracer bullet: Random Entropy to the Entropy and Mnemonic Cards

**What to build:** A user opens `/`, gets fresh Random Entropy (128 or 256 bits) and sees Cards 1 (Entropy) and 2 (Mnemonic). This ticket establishes the reusable Card, the Steps/Code expansion and the mechanism that displays real function source, which every later Card reuses. Includes the footer learning-tool line. See `ADR-0001` and the Card Contract in the spec.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Fresh Random Entropy is generated on page load and on demand; the length control switches 128/256
- [ ] Card 1 shows hex and bit count; Card 2 shows the words and the word count; each has a copy action
- [ ] Each Card is collapsed by default, with one expand control revealing `Steps` and `Code` tabs
- [ ] The `Code` tab shows the source of the same function that produces the Card's value
- [ ] Each Card has a subtle `Why` link to the relevant concept Guide route
- [ ] A small footer line (not a banner) says this is a learning tool, not for real funds
- [ ] BIP-39 vectors pass in Vitest
- [ ] A Playwright test verifies the Card Contract (max two primary values, collapsed by default)
