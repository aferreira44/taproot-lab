# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Split CI into `quality` (lint, format, typecheck, unit, build, build-output tests) and `qa` (E2E, axe, Lighthouse against the downloaded production artifact) jobs.
- CI route registry (`src/ci-routes.ts`) drives smoke tests and axe audits on every public route in light and dark color schemes, including Lighthouse accessibility/best-practices assertions at 1.0.
- `RunnableCode` scrollable code blocks are keyboard focusable and its Run button has a visible focus ring.

## [0.1.0] - 2026-12-27

Initial public release.

### Added

- Six-card pipeline (Entropy → Mnemonic → Seed → Account Key → Address → Descriptor) with Steps traces, box diagrams of the derivation chains, and a Code tab that runs the production functions.
- Controls for random entropy (128/256-bit), hex input, dice rolls, flip-one-bit, and optional BIP-39 passphrase, with Avalanche diff highlighting.
- Hand-written BIP-39, BIP-32, Base58Check, PBKDF2 flow, bech32m, BIP-341 Taproot tweak, and BIP-380 descriptor checksum in `crypto/`, validated against official vectors and differential tests against `@scure`.
- Reference page (`/reference`) with one worked example per Card and Build pages (`/reference/build/*`) for `bech32m`, `taproot-tweak`, `descriptor-checksum`, and `bip32`.
- Offline PWA with precache, strict CSP headers, self-hosted fonts, and no persistence of secrets.
- Vitest unit suite (101 tests), build-boundary tests, and Playwright e2e suite (32 specs covering accessibility, offline/network boundary, vectors, anchors, diagrams, and layout).
- CI workflow running lint, format, typecheck, unit tests, build, build-output tests, and e2e on Chromium.
- Architecture decision records (ADR-0001 to ADR-0004), design system, and glossary.

[0.1.0]: https://github.com/aferreira44/taproot-lab/releases/tag/v0.1.0
