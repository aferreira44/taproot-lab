# 05: Address Card steps (child derivation, scriptPubKey, bech32m)

**What to build:** Card 5 shows the whole path from the Account Key to `bc1p...`, including the `0/0` child derivation that is invisible today. Ships `#address`. Derivation is public, from the account xpub (spec, decision 1).

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] `0/0` is derived publicly from the account xpub, so the Card needs no private key; `crypto/taproot-tweak.ts` gains a public-key tweak path (even-Y lift, then `Q = P + t·G`) and its Build page and tests follow; the old private-key path is removed once nothing uses it
- [ ] `src/crypto/taproot-address.ts` uses the hand-written BIP-32 and no longer uses `HDKey`
- [ ] The tweak and bech32m return `{ result, trace }`; Steps match the spec table for Card 5, including the two child rows, the internal key, `TapTweak`, the Output Key, the scriptPubKey and the bech32m encoding
- [ ] The Card's `Why` links to `/reference#address`
- [ ] `/reference#address` has `#address-child-key`, `#address-internal-key` (x-only and even-Y parity, with the minimum Schnorr needed), `#address-tweak` (key-path vs script-path, MAST, why BIP-86 tweaks with no script tree, and a note that the lab never builds a script-path) and `#address-bech32m` (witness version 1); every value uses `<TestVector>` and it links to the `bech32m` and `taproot-tweak` Build pages
- [ ] BIP-350 and BIP-341 vectors pass, and `abandon ... about` end to end still produces `bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr`
