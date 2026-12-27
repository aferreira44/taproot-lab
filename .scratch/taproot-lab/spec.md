# Taproot & Descriptors Lab: SPEC (v1)

> Guides and Steps in this v1 spec are superseded by `.scratch/reference-page/spec.md`.

Vocabulary follows `GLOSSARY.md`. Decisions are recorded in `docs/adr/0001`–`0003`.

## Goal

A 100% client-side interactive lab that teaches beginners how Entropy becomes a Bitcoin Taproot Address (`bc1p...`) and a Descriptor (`tr(...)`). The main tool stays minimal. Deep explanations live in Guides inside the same repo.

## Scope

**v1 ships:** the tool, `/guide/taproot`, `/guide/descriptors`, and Build pages for `bech32m`, `taproot-tweak` and `descriptor-checksum`.

**Later (v2+):** `/guide/build/bip32`, script-path support, testnet, coin and card-shuffle entropy, mnemonic input, i18n.

**Fixed for v1:** mainnet only, key-path only (BIP-86, no script tree), English only, account `0`, chain `0`, address index `0`.

## Routes

- `/`: Controls plus the Pipeline of six Cards.
- `/guide/taproot`: Schnorr, key-path vs script-path, MAST, parity.
- `/guide/descriptors`: why a bare xpub fails, descriptor syntax, checksum, watch-only.
- `/guide/build/bech32m`, `/guide/build/taproot-tweak`, `/guide/build/descriptor-checksum`: one page per hand-written primitive; each shows and runs the production code.

`/guide/taproot` and `/guide/descriptors` are the conceptual targets of each Card's `Why` link. Build pages are linked from the Steps and Code tabs.

## Invariants (Must Hold)

1. **Official test vectors:** unit tests verify BIP-39, BIP-32/BIP-86, BIP-350/BIP-341 and BIP-380 (descriptor checksum) vectors. The BIP-86 vector (`abandon ... about` to `bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr`) is the end-to-end check for the whole Pipeline. Hand-written code passes the same vectors.
2. **Avalanche visibility:** changing 1 bit of Entropy or the Passphrase highlights the downstream affected Cards.
3. **Zero-noise UI:** no long paragraphs, glossaries or marketing banners on `/`.
4. **Client-only boundary:** no backend calls, no telemetry, no key transmission, and no persistence of secrets.

## Controls

- **Entropy source:** Random (`crypto.getRandomValues`), Hex, or Dice.
- **Length:** 128 or 256 bits (Random and Dice only).
- **Flip 1 bit:** acts on the final Entropy bytes, switches the source to Hex showing the flipped value, and reports which bit changed. A bit grid allows choosing the bit.
- **Passphrase:** optional string feeding the Seed.
- Derivation path indices are shown read-only.

### Entropy sources

- **Random:** fresh on page load and on demand.
- **Hex:** the length control is disabled and follows the pasted value (32 hex chars = 128 bits, 64 = 256 bits). Whitespace and a `0x` prefix are stripped. Any other length shows an inline error and the Pipeline stays empty.
- **Dice:** digits `1–6` only, with a live roll count and a progress indicator toward the minimum (50 rolls for 128 bits, 99 for 256). Entropy is `SHA-256(rolls)`: the full hash for 256 bits, its first 16 bytes for 128 bits. Below the minimum the Pipeline shows an empty state. Changing the length keeps the rolls and re-truncates.

## Pipeline

| # | Card | Primary values (max 2) | In Steps |
|---|---|---|---|
| 1 | Entropy | hex, bit count | checksum bits |
| 2 | Mnemonic | words, word count | 11-bit groups |
| 3 | Seed | 128-hex-char seed, passphrase flag | PBKDF2 inputs |
| 4 | Account Key | account xpub, master fingerprint | xprv (hidden behind a reveal toggle), path |
| 5 | Address | `bc1p...` address, Output Key (x-only hex) | internal key, tweak |
| 6 | Descriptor | full descriptor with checksum, checksum | key origin parts |

The descriptor format is `tr([fp/86h/0h/0h]xpub.../0/*)#checksum`: `h` hardened marker, receive chain only. The Descriptors guide mentions the `'` and `<0;1>` variants.

## Card Contract

- Max 2 primary values per Card, plus a copy action.
- One expand control per Card. Collapsed by default. Expanded, it shows two tabs: `Steps` (intermediate values) and `Code` (the real function source, the same function that produces the value).
- A subtle `Why` link pointing to `/guide/taproot` or `/guide/descriptors`.

## Avalanche

- Every change (including regenerating Random) diffs each Card's primary values against their previous values.
- Character-level diff for hex, base58 and bech32m values. Word-level diff for the Mnemonic (all words marked changed if the word count changes).
- Changed parts highlight and fade after about 2 seconds. A Passphrase change skips Cards 1 and 2, and the UI shows that.
- Announced through an `aria-live` region. The fade is disabled under `prefers-reduced-motion`.

## Stack

- Vite + React + TypeScript (strict) + React Router; shadcn + Tailwind.
- Guides are MDX. They import only from `guide-kit/` and `crypto/` (ADR-0003), enforced by an ESLint `no-restricted-imports` rule.
- Crypto per ADR-0001: `@scure`/`@noble` for primitives; bech32m, Taproot tweak and descriptor checksum hand-written in `crypto/`.
- pnpm, ESLint, Prettier. `git init` the repo.

## Offline, security and deploy

- Deployed on Vercel. `vercel.json` provides the SPA rewrite to `index.html` and the CSP headers.
- CSP: `default-src 'self'; connect-src 'self'`, no remote fonts or scripts. Fonts are self-hosted.
- `vite-plugin-pwa` (Workbox) precaches the whole build (tool, Guides, fonts). Updates apply on the next full page load, with no `skipWaiting`, no auto-reload and no toast.
- Minimal web manifest and icons so the app is installable through the browser's native UI. No in-app install prompt.
- State is in-memory only. No `localStorage`, cookies or URL state. A reload starts with fresh random entropy.
- Mnemonic input is not supported in v1.
- A small footer line (not a banner) states this is a learning tool and not for real funds.

## Layout and accessibility

- Single-column vertical Pipeline, mobile-first.
- Light and dark themes follow the system, with no toggle.
- Controls, expand/collapse and copy are fully keyboard-operable.
- English only; no i18n library.

## Testing and CI

- **Vitest:** the invariant 1 vectors, plus Dice and bit-flip logic.
- **Playwright (small suite):** avalanche highlighting, the Card Contract (max two values, collapsed panel by default), offline loading, and no external network requests.
- **Build test:** fails if the output references any external origin.
- **GitHub Actions:** lint, typecheck, tests and build.
