# BIP-39, BIP-32 and PBKDF2 are written in this repo and return a trace

The Steps tab must show every real intermediate value (checksum bits, 11-bit groups, PBKDF2 inputs, each hardened derivation, the child key at `0/0`), and `@scure/bip39` and `@scure/bip32` only return final results. So BIP-39, BIP-32 (master key, CKDpriv, CKDpub, serialization), Base58Check and the PBKDF2 flow are hand-written in `crypto/`, built on `@noble/hashes` and `@noble/curves` primitives and using `@scure` as the behavioural reference. This supersedes the part of ADR-0001 that delegated BIP-39 and BIP-32 to libraries; the hand-written bech32m, Taproot tweak and descriptor checksum are unchanged. The 2048-word English list still comes from `@scure/bip39/wordlists/english`, because it is data, not logic.

`@scure/bip39` and `@scure/bip32` become dev dependencies used only as a test oracle.

## Considered Options

- Keep `@scure` for the result and recompute the steps separately: rejected, because it is an illustrative-only copy of the code, which ADR-0001 forbids.
- Show only what `@scure` exposes: rejected, because the Steps tab could not explain the real process.

## Consequences

Hand-written code in a cryptographic domain risks subtle bugs. It must pass the official vectors (BIP-39 with and without passphrase, BIP-32 vectors 1 to 5, BIP-86) and a differential test that compares it with the published `@scure` packages on many random inputs (128 and 256-bit entropy, varied passphrases and paths). The footer still states the lab is not for real funds.

Every `crypto/` function that feeds a Card is built from small, clean, pure functions that the Code tab shows. Only the composing function builds the trace and returns `{ result, trace }`, where each trace row has a title, an operation, its inputs and its output. The Steps tab, the Code tab, the Build pages and the Reference `<TestVector>` components all read that same execution, so the explanation cannot drift from the code.
