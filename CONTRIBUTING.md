# Contributing

Thanks for taking a look. This is a small educational repo; focused bug fixes, missing test vectors, and documentation corrections are all welcome.

## Setup

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Node 22+ and pnpm 10.11 are required (see `packageManager` in `package.json`).

## Before opening a PR

```bash
pnpm lint
pnpm format
pnpm typecheck
pnpm test
pnpm build
pnpm test:build
pnpm exec playwright install --with-deps chromium
pnpm test:e2e
```

CI runs the same commands. If you change a hand-written primitive, add or update the corresponding official vector and keep the differential test against `@scure` passing.

## Ground rules

- **No backend, no telemetry, no persistence of secrets.** Anything that adds a network request, an external origin, or storage of entropy/mnemonic/passphrase will be rejected; `src/security/no-persistence.test.ts` and `src/build/no-external-origins.test.ts` enforce this.
- **One source of truth for crypto.** The Code tab, Steps trace, Build pages, and Reference `<TestVector>` must read the same function. Do not add illustrative-only copies of crypto code.
- **Portable content.** `reference/**/*.mdx` may import only from `reference-kit/` and `crypto/` (ADR-0003); ESLint enforces it.
- **Keep docs honest.** If you change a trade-off or invariant, update the matching ADR in `docs/adr/` and the README.
- **Not for real funds.** The disclaimer stays.

## Commit style

Short imperative subject lines, e.g. `Add BIP-380 checksum edge case vector`. Keep unrelated changes in separate commits.
