# 03: Seed Card (hand-written PBKDF2 flow)

**What to build:** Card 3 uses the hand-written seed derivation and shows its numbered Steps. Ships `#seed` and `#seed-passphrase`.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] The seed derivation (salt `"mnemonic"` plus Passphrase with NFKD, PBKDF2-HMAC-SHA512, 2048 rounds) is hand-written in `crypto/` on `@noble` primitives and returns `{ result, trace }`, replacing `mnemonicToSeedSync` in `src/crypto/seed.ts`
- [ ] Steps match the spec table for Card 3 and start from the Mnemonic input
- [ ] The Card's `Why` links to `/reference#seed`
- [ ] `/reference#seed` explains the salt, the stretching and why any Passphrase is valid (a wrong one is a different wallet, not an error); `#seed-passphrase` covers the Passphrase itself; both use `<TestVector>`
- [ ] BIP-39 seed vectors with and without passphrase pass, and the differential test against `@scure/bip39` covers varied passphrases, including non-ASCII
