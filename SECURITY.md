# Security Policy

## Scope

Taproot Lab is a client-only educational tool. It has no backend, no accounts, no telemetry, and stores nothing about your inputs. It is **not a wallet** and must not be used to generate or manage keys for real funds.

In scope:

- Cryptographic correctness bugs: divergence from BIP-39, BIP-32, BIP-86, BIP-340/341/350, or BIP-380, or hand-written primitives disagreeing with the official vectors or `@scure`.
- Violations of the client-only boundary: any network request to an external origin, or any persistence of entropy, mnemonic, or passphrase (cookies, `localStorage`, `sessionStorage`, URL, IndexedDB).
- Content Security Policy or service worker issues that let the app load external code or leak inputs.
- Dependency vulnerabilities that affect the shipped bundle.

Out of scope:

- Users entering real seed phrases into the tool. The app generates ephemeral values for learning; do not paste real secrets.
- The static design mockups in `docs/design/` (not shipped, never served).

## Reporting

Please report vulnerabilities privately by email to **hello@andreferreira.me** with:

- A description of the issue and the affected file or route.
- Steps to reproduce, or a failing test / proof of concept.
- The expected impact.

Do not open a public issue for security reports. You should receive an acknowledgement within a few days. Once a fix is available it will be released with a note in `CHANGELOG.md`, and credit will be given unless you prefer otherwise.

## Supported versions

The latest release on `main` receives fixes. There are no long-term support branches.
