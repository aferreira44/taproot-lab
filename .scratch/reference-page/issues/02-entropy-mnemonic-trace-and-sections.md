# 02: Trace contract, hand-written BIP-39, Steps for Entropy and Mnemonic

**What to build:** The first Card pair on the new model. BIP-39 is hand-written in `crypto/` with the `{ result, trace }` contract, a shared Steps row component renders any trace, and the Entropy and Mnemonic Cards use it. Ships the `#entropy` and `#mnemonic` sections and retargets those Cards' `Why` links. See `ADR-0004` and the Steps and Reference sections of the spec.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] BIP-39 (entropy to mnemonic) is hand-written in the shared `crypto/` folder as small pure functions plus a composing function returning `{ result, trace }`, replacing the `@scure/bip39` call in `src/crypto/mnemonic.ts`; the wordlist is still imported from `@scure/bip39/wordlists/english`
- [ ] A shared Steps row component renders a trace as a numbered chain in the four-part format, with the first row as the input from the previous Card, truncated long values with copy and expand, and a `Learn more` link
- [ ] Card 1 and Card 2 Steps match the spec table (the checksum belongs to Card 2); the ad hoc JSX in `HomePage.tsx` for these Cards is gone
- [ ] The Code tab shows the small functions and collapses the composing function
- [ ] The Cards' `Why` links point to `/reference#entropy` and `#mnemonic`
- [ ] `/reference#entropy` follows the spec's Entropy section (entropy, Random, Hex and Dice, the all-zero example, the 99-roll note) and `#mnemonic` covers the checksum, the 11-bit groups and the wordlist; every value comes from `<TestVector>` and the sections follow the template
- [ ] BIP-39 vectors still pass, and a differential test against `@scure/bip39` on random entropy (128 and 256 bits) passes
- [ ] The existing Card Contract and avalanche e2e tests still pass
