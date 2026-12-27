# Taproot Lab

[![CI](https://github.com/aferreira44/taproot-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/aferreira44/taproot-lab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
![Node 22](https://img.shields.io/badge/node-%3E%3D22-brightgreen)
![pnpm 10](https://img.shields.io/badge/pnpm-10.11-blue)

A 100% client-side lab that shows how entropy becomes a Bitcoin Taproot address (`bc1p…`) and an Output Descriptor (`tr(…)`), one visible step at a time. Every intermediate value — checksum bits, PBKDF2 inputs, hardened derivations, the TapTweak hash, bech32m 5-bit groups — is computed in your browser from hand-written code you can read on the page.

![Taproot Lab pipeline showing entropy through descriptor](docs/screenshots/lab.png)

**Not for real funds.** Entropy, mnemonics, and passphrases are for learning only and never leave memory.

## Quickstart

Requires **Node 22+** and **pnpm 10.11** (`corepack enable` will pick up the pinned version from `packageManager`).

```bash
pnpm install --frozen-lockfile
pnpm dev                     # http://localhost:5173
```

Run the quality gates that CI runs:

```bash
pnpm lint                    # ESLint (TypeScript + MDX portability rules)
pnpm format                  # Prettier check
pnpm typecheck               # tsc -b --noEmit
pnpm test                    # 101 Vitest unit tests
pnpm build                   # production build + service worker
pnpm test:build              # asserts the bundle has no external origins
pnpm exec playwright install --with-deps chromium
pnpm test:e2e                # 48 Playwright specs (a11y, offline, vectors, CSP, diagrams)
```

## What it does

- **Pipeline** — six Cards: Entropy → Mnemonic → Seed → Account Key → Address → Descriptor. Each Card shows at most two primary values and expands into **Steps** (a box diagram of the derivation chain plus every operation with real inputs and output) and **Code** (the same functions that produced the values).
- **Controls** — random entropy (128 or 256 bits), hex input, dice rolls, a flip-one-bit button, and an optional BIP-39 passphrase.
- **Avalanche** — changing one bit or the passphrase highlights every downstream value that changed, so the diffusion is visible instead of asserted.
- **Reference** (`/reference`) — one worked example explained in depth, one section per Card, with live `<TestVector>` values and links from every Steps row.
- **Build pages** (`/reference/build/*`) — `bech32m`, `taproot-tweak`, `descriptor-checksum`, and `bip32`, each walking through one hand-written primitive and running the same production code via `<RunnableCode>`.
- **Offline PWA** — the whole app is precached and serves no external requests. Dark mode follows the system preference.

![Reference page with worked example values](docs/screenshots/reference.png)

## Architecture

```mermaid
flowchart TD
  subgraph UI["React app (src/)"]
    Controls[Controls] --> Pipeline[Pipeline Cards]
    Pipeline --> Steps[Steps trace]
    Pipeline --> Code[Code tab]
    Pipeline --> Avalanche[Avalanche diff]
  end

  subgraph Core["Hand-written crypto (crypto/, imported by src/crypto/)"]
    Entropy["entropy / dice / flip-bit"] --> BIP39["BIP-39 + PBKDF2 (hand-written)"]
    BIP39 --> BIP32["BIP-32 key derivation (hand-written)"]
    BIP32 --> Tweak["BIP-341 TapTweak"]
    Tweak --> Bech32m["bech32m address"]
    BIP32 --> Descriptor["BIP-380 descriptor + checksum"]
  end

  UI --> Core

  subgraph Content["Portable content (imports only reference-kit/ + crypto/)"]
    Reference["reference/*.mdx"] --> Kit["reference-kit/ components"]
    Kit --> Core
  end

  Primitives["@noble/curves, @noble/hashes"] --> Core
  Scure["@scure/bip32, @scure/bip39 (dev-only test oracle)"] -.->|"differential tests"| Core
```

The key split: `crypto/` contains small pure functions that return `{ result, trace }`; the app, the Code tab, the Build pages, and the Reference test vectors all consume the same execution, so the explanation cannot drift from the implementation. `src/crypto/` holds UI-facing adapters (entropy sources, descriptors, accounts) that compose those primitives.

`reference/**/*.mdx` and `reference-kit/` are portable: an ESLint `no-restricted-imports` rule (ADR-0003) forbids them from importing app state, so the content can be copied to another repo with `crypto/` and `reference-kit/` alone.

## Invariants

These are enforced by tests, not just documented:

| Invariant                                                                                                  | Enforced by                                                                                                |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| No backend, no telemetry, no analytics                                                                     | `src/build/no-external-origins.test.ts`, `e2e/offline-security.spec.ts`                                    |
| Entropy, mnemonic, and passphrase are never written to `localStorage`, cookies, sessionStorage, or the URL | `src/security/no-persistence.test.ts`, `e2e/offline-security.spec.ts`                                      |
| Shipped bundle has no external origins; fonts are self-hosted                                              | `src/build/no-external-origins.test.ts`, `src/build/scure-bundle.test.ts`                                  |
| Hand-written BIP-39/BIP-32 match `@scure` on random inputs and official vectors                            | `src/crypto/*-handwritten.test.ts`, `src/crypto/bip86-pipeline.test.ts`                                    |
| bech32m, Taproot tweak, and descriptor checksum match BIP-350/341/380 vectors                              | `src/crypto/bech32m.test.ts`, `src/crypto/taproot-tweak.test.ts`, `src/crypto/descriptor-checksum.test.ts` |
| The `abandon … about` vector yields the BIP-86 receive address at `m/86'/0'/0'/0/0`                        | `e2e/bip86-vector.spec.ts`                                                                                 |
| Reference `#anchor` links all resolve; pages load offline                                                  | `e2e/help-links.spec.ts`, `e2e/reference.spec.ts`                                                          |
| WCAG checks via axe and no horizontal overflow on narrow viewports                                         | `e2e/accessibility.spec.ts`, `e2e/reference-quality.spec.ts`                                               |
| CSP and strict response headers in production                                                              | `vercel.json`, `src/vercel-config.test.ts`, `vite.config.ts` (preview)                                     |

## Trade-offs and non-goals

- **Hybrid crypto sourcing.** `@noble/hashes` and `@noble/curves` provide field arithmetic, hashes, and secp256k1; BIP-39, BIP-32, Base58Check, PBKDF2 flow, bech32m, TapTweak, and the descriptor checksum are implemented here because they are the teaching core (ADR-0001, superseded in part by ADR-0004). The risk of hand-written crypto is mitigated by official vectors plus differential tests against `@scure`; the `@scure` packages stay dev-only as a test oracle.
- **No persistence, by design.** Reloading resets to fresh random entropy. This costs shareable URLs and session restore, and buys a hard guarantee that secrets never hit disk or browser history (ADR-0002). The mnemonic is never an input in v1.
- **Service worker updates apply on the next full load** (`skipWaiting: false`) so an in-progress session is never swapped out mid-derivation.
- **CSP uses `connect-src 'self'`** rather than `'none'` because the service worker fetches its own precache. No other origin is permitted.
- **Single bundle.** The production JS is ~520 kB (163 kB gzipped) and fully precached for offline use; code-splitting the Reference content is a possible future optimization, not a goal.
- **Script-path spending is out of scope.** The lab builds BIP-86 key-path output only; script-path and MAST are explained in the Reference but never derived.
- **Not a wallet.** No signing, no key storage, no network access. Do not use generated values for real funds.

## Project layout

```text
crypto/                 hand-written primitives + BIP test vectors + traces
src/crypto/             app-facing adapters and unit tests
src/components/         pipeline Cards, Steps, Code, Controls, Avalanche
src/contexts/           in-memory lab session (no persistence)
src/security/           no-persistence tests
src/build/              bundle-boundary tests against dist/
reference/              Reference + Build MDX pages
reference-kit/          portable MDX components (RunnableCode, TestVector, …)
e2e/                    Playwright specs
docs/adr/               architecture decision records (0001–0004)
docs/design/            static design mockups (not shipped)
DESIGN.md               visual system and voice
GLOSSARY.md             domain vocabulary used across code and docs
```

## Documentation

- [Architecture decisions](docs/adr/) — ADR-0001 hybrid crypto sourcing, ADR-0002 client-only/no persistence, ADR-0003 portability boundary, ADR-0004 hand-written BIP-39/BIP-32 with trace.
- [Design system](DESIGN.md) and [glossary](GLOSSARY.md).
- [Security policy](SECURITY.md).
- [Changelog](CHANGELOG.md).

## Contributing

Issues and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Run `pnpm lint && pnpm typecheck && pnpm test` before opening a PR.

## License

[MIT](./LICENSE) © André Ferreira
