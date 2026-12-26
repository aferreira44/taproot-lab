# Client-only, offline-capable, and no persistence of secrets

The app makes no backend calls and sends no telemetry. A service worker precaches the whole build for offline use, and no entropy, Mnemonic or Passphrase is ever written to `localStorage`, cookies or the URL: a reload starts from fresh random entropy. Because the service worker must fetch its own precache, the CSP is `connect-src 'self'` rather than `'none'`, and a build test fails if the output references any external origin. Fonts are self-hosted.

## Considered Options

- Persisting state or putting it in the URL for shareability: rejected because it would write secrets to disk or browser history.
- No service worker, relying on users to save the bundle: rejected because offline use is a requirement.

## Consequences

Updates apply on the next full page load, with no `skipWaiting`, no auto-reload and no toast, so a mid-session user never loses in-memory state. The Mnemonic is never an input in v1.
