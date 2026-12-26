# 12: Offline, CSP and security boundary

**What to build:** The whole app, including all Guides, works offline, and the client-only boundary is enforced by tests rather than promised. This satisfies invariant 4. See `ADR-0002`.

**Blocked by:** 01 (can run in parallel with feature work)

**Status:** ready-for-agent

- [ ] `vite-plugin-pwa` (Workbox) precaches the whole build: tool, Guides and fonts
- [ ] Updates apply on the next full page load, with no `skipWaiting`, no auto-reload and no toast
- [ ] A minimal manifest and icons make the app installable through the browser's native UI, with no in-app install prompt
- [ ] `vercel.json` sets the CSP `default-src 'self'; connect-src 'self'`
- [ ] Fonts are self-hosted, with no remote fonts or scripts
- [ ] A build test fails if the output references any external origin
- [ ] A Playwright test loads the tool and a Guide offline and sees no external requests
- [ ] No entropy, Mnemonic or Passphrase is written to `localStorage`, cookies or the URL, and a test checks this
