# Reference page and didactic Steps: SPEC

Vocabulary follows `GLOSSARY.md`. Decisions are recorded in `docs/adr/0001`–`0004`.

This is a follow-up to `.scratch/taproot-lab/spec.md` (v1), which is shipped and stays untouched as the historical record. This spec supersedes the v1 parts about Guides and about Steps. Everything else in v1 (Controls, Card Contract, Avalanche, offline, CSP, stack) still holds unless stated here.

## Problem

The shipped Guides explain Taproot and Descriptors in the abstract, but they do not explain the steps of the lab. Today the `Why` links on Entropy, Mnemonic and Seed all point to `/guide/taproot`, which never mentions entropy, mnemonics or seeds. The Steps tab is a flat list of values with no explanation, and several real operations are invisible (the SHA-256 checksum is shown, but not how it joins the entropy; the master key, the hardened levels and the `/0/0` child are not shown at all).

## Goal

Replace the two concept Guides with one **Reference** page that explains every step of the Pipeline: what entropy is, how each entropy source works, and for each Card its inputs, its transformation and the outputs the next Card consumes. Make the Steps tab show that same process, one real operation per row. Every help link in the lab points to the matching section of the Reference.

## State today (baseline)

- Routes `/guide/taproot`, `/guide/descriptors`, `/guide/build/{bech32m,taproot-tweak,descriptor-checksum}`; MDX in `guides/`; components in `guide-kit/`; shared code in `crypto/`.
- BIP-39 (`src/crypto/mnemonic.ts`, `seed.ts`), BIP-32 (`account.ts`) and the address derivation (`taproot-address.ts`) use `@scure/bip39` and `@scure/bip32`; bech32m, the Taproot tweak and the descriptor checksum are hand-written in `crypto/`.
- Steps are per-Card ad hoc components (`AccountKeySteps`, `AddressSteps`, `DescriptorSteps`, inline JSX in `HomePage.tsx`).

## Scope

**In:** the `/reference` page, `reference-kit`, hand-written BIP-39, BIP-32, Base58Check and PBKDF2 flow with a trace, the new Steps rows, help links from Cards and Controls, a `bip32` Build page, migration of the existing Build pages, and removal of the two concept Guides.

**Out:** script-path, testnet, coin and card entropy, mnemonic input, i18n, any change to Controls behaviour, the Avalanche or the Card Contract.

## Routes

- `/reference`: index plus one section per Card, anchors `#entropy`, `#mnemonic`, `#seed`, `#account-key`, `#address`, `#descriptor`.
- `/reference/build/bip32`, `/reference/build/bech32m`, `/reference/build/taproot-tweak`, `/reference/build/descriptor-checksum`.
- Removed at the end: `/guide/taproot`, `/guide/descriptors`, and the `/guide/build/*` prefix, with no redirects (decision 2).

## Reference page

- **Section template:** *What it is*, *Goes in*, *Transformation* (numbered, with the example's real values), *Comes out* (what the next Card consumes), and an optional *Try it* (only where the Avalanche teaches something: Entropy, Passphrase).
- **Depth rule:** a section explains only the primary values and the Steps rows of its Card. Each has a subsection with an anchor (for example `#mnemonic-checksum`, `#seed-passphrase`, `#address-tweak`).
- **Fixed worked example:** the BIP-39 test vector `abandon ... about`, followed through every section. The page cannot read app state (ADR-0003). The top has a one-screen overview table (In → Out per Card), the index and a notice: every value comes from a public test vector, never use it for real funds. Its all-zero 128-bit Entropy is the example of predictable entropy.
- **Entropy section:** what entropy is (unpredictability measured in bits; why 128 or 256) and the three sources: Random (browser CSPRNG), Hex (bring your own; predictable values are unsafe) and Dice (physical; `SHA-256(rolls)`). A roll carries log2(6) ≈ 2.585 bits, so 50 rolls give ≈129.2 bits and 99 rolls ≈255.9 bits, a hair under 256. A note explains that 99 is the common convention and that SHA-256 conditions the result. Coin and card entropy are not mentioned until they ship.
- **Address and Descriptor sections** absorb the Taproot and descriptor concepts that explain the step: Schnorr and even-Y parity (internal key), key-path vs script-path and MAST (why BIP-86 tweaks with no script tree), why a bare xpub fails, descriptor syntax and the `'` and `<0;1>` variants, and watch-only use. Script-path is a short "what this lab does not do" note.
- **Account Key section** is short and conceptual (what each level of `m/86'/0'/0'` means, what hardened prevents) and links to the `bip32` Build page for the full walkthrough.
- **Language and level:** English. A short `<Callout>` defines bit, byte and hex on first use. No cryptography prerequisites.
- **Values:** no value is typed by hand in the MDX; they come from `<TestVector>`. `<RunnableCode>` appears only on Build pages.
- **Visual base:** the existing guide mockups in `references/`, adapted to one page with an index.

## Steps

The Steps tab is a numbered chain. The first row is always the input from the previous Card (for example "from Card 3: Seed"), each row's output is the visible input of the next, and the last row is the Card's primary value. Long values are truncated in the middle with copy and expand actions.

Each row has four parts: a plain-language title; one sentence saying what happens and why; the operation (`SHA-256`, `HMAC-SHA512`, `PBKDF2`...) with its inputs and output as real values; and a `Learn more` link to the matching subsection of `/reference`.

| Card | Steps |
|---|---|
| 1 Entropy | bytes as hex; the same bits in binary (128 or 256) |
| 2 Mnemonic | SHA-256 of the entropy; first 4 or 8 bits as checksum; entropy plus checksum (132 or 264 bits); 11-bit groups; index 0–2047 per group; word per index |
| 3 Seed | words plus Passphrase; salt `"mnemonic"` plus Passphrase; PBKDF2-HMAC-SHA512, 2048 rounds; 64 bytes |
| 4 Account Key | HMAC-SHA512 (`"Bitcoin seed"`, seed); master key and chain code; master public key and fingerprint; one hardened step per path level (`86'`, `0'`, `0'`), each with key and chain code; serialized xprv (behind the reveal toggle) and xpub (Base58Check) |
| 5 Address | account key; child `0` (receive chain); child `0` (address index); compressed public key; internal key (x-only); `TapTweak` tagged hash; Output Key `Q = P + t·G`; scriptPubKey `OP_1 <Q>`; bech32m encoding (hrp, witness version 1, 5-bit groups, checksum); `bc1p...` |
| 6 Descriptor | fingerprint and path; key origin `[fp/86h/0h/0h]`; account xpub; `tr(KEY/0/*)`; BIP-380 checksum; full descriptor |

The Avalanche highlights primary values only, not Steps rows. Row titles and details are checked against the BIPs while writing each Card's ticket.

## Help links

- Each Card's `Why` link keeps its label and points to its section in `/reference`.
- Controls get a help icon: Entropy source and Length → `#entropy`; Flip 1 bit → `#entropy-avalanche`; Passphrase → `#seed-passphrase`.
- Each Steps row links to its subsection. The Code tab and the Reference sections link to the Build pages.
- The Descriptor Card takes the Account Key's xpub and fingerprint. It does not use the Address.

## Code

Per ADR-0004, BIP-39, BIP-32 (master key, CKDpriv, CKDpub, serialization), Base58Check and the PBKDF2 flow are hand-written in the shared `crypto/` folder (so the Reference and Build pages may import them, ADR-0003) on `@noble` primitives. Each is a set of small, clean, pure functions plus a composing function returning `{ result, trace }`; a trace row has a title, an operation, its inputs and its output. The existing hand-written bech32m, tweak and descriptor checksum get the same shape. The Steps tab, the Code tab, the Build pages and `<TestVector>` all read that same execution. The Code tab shows the small functions and collapses the composing function.

`@scure/bip39` and `@scure/bip32` become dev dependencies used as a test oracle; the 2048-word list stays a runtime import from `@scure/bip39/wordlists/english`.

## Invariants (additions to v1)

1. **Official vectors (extends v1 invariant 1):** the hand-written code passes the BIP-39 vectors (with and without passphrase), BIP-32 vectors 1 to 5 and BIP-86, and a differential test compares it with the published `@scure` packages on many random inputs (128 and 256-bit entropy, varied passphrases and paths).
2. **Explanation cannot drift:** every value shown in the Reference comes from a `<TestVector>` checked against `crypto/` in Vitest, and every Steps row renders the trace the production function returns.
3. **No dead help links:** every help link in the app resolves to an existing anchor in `/reference`.

## Testing

- **Vitest:** the vectors and differential tests above, the `<TestVector>` checks, the trace contract, the import-boundary lint test renamed for `reference-kit`.
- **Playwright:** help-link integrity, the Reference and Build pages load offline, and the existing suites (Card Contract, avalanche, offline, a11y) still pass with the new Steps.

## Decisions taken after review

1. **Address derivation:** the Address Card derives `0/0` publicly from the account xpub, so it needs no secret. `crypto/taproot-tweak.ts` gains a public-key tweak path (lift to even Y, then `Q = P + t·G`), and its Build page and tests follow.
2. **Old URLs:** no redirects. `/guide/*` is removed outright; the unknown-path fallback applies.
