---
status: superseded in part by ADR-0004
---

# Hybrid crypto sourcing: libraries for primitives, hand-written for the teaching core

The lab uses audited `@scure/bip39`, `@scure/bip32`, `@noble/curves` and `@noble/hashes` for PBKDF2, HMAC-SHA512, secp256k1, tagged hashes, BIP-39 and BIP-32. Bech32m, the Taproot tweak and the descriptor checksum are written in this repo, because they are the pedagogical core and small enough to own. The Code tab and the Build pages show and run that same production code, so the code a reader sees is the code that runs.

## Considered Options

- Libraries for everything: safest, but the Code tab would only show glue calls and teach nothing.
- Hand-write everything: most educational, but re-implements well-audited primitives and raises the risk of subtle bugs.

## Consequences

Every hand-written module must pass the official vectors (BIP-350/341 for bech32m and tweak, BIP-380 for the checksum). The tool and the Build pages must not diverge, so no illustrative-only copies of the code are allowed.
