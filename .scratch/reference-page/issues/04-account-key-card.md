# 04: Account Key Card (hand-written BIP-32)

**What to build:** Card 4 uses hand-written BIP-32 and Base58Check, with the full chain of Steps. Provides the public derivation the Address Card needs. Ships `#account-key`.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] BIP-32 is hand-written in `crypto/`: master key from the Seed, hardened child derivation, public child derivation, fingerprint, and xprv/xpub serialization with Base58Check; each returns `{ result, trace }`; `src/crypto/account.ts` stops using `HDKey`
- [ ] Card 4 still shows the account xpub and the master fingerprint
- [ ] Steps match the spec table for Card 4; the xprv still appears only in Steps, behind the reveal toggle
- [ ] The Card's `Why` links to `/reference#account-key`
- [ ] `/reference#account-key` is short and conceptual (each level of `m/86'/0'/0'`, what hardened prevents, xprv vs xpub, the fingerprint), uses `<TestVector>` and links to the `bip32` Build page
- [ ] BIP-32 vectors 1 to 5 and the BIP-86 account vector pass, and the differential test against `@scure/bip32` on random seeds and paths passes
