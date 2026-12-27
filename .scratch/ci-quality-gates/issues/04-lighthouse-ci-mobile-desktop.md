# 04: Lighthouse CI mobile and desktop across CI routes

**Status:** resolved

- [x] Lighthouse CI audits every route from the shared CI routes list with mobile emulation and with desktop emulation
- [x] Assertions require accessibility and best-practices minimum score of 1, with performance and SEO assertions off
- [x] Each URL runs once per form factor
- [x] Reports upload to temporary public storage
- [x] The assertions run as steps in the browser QA job against the downloaded production build served by the preview server
- [x] Local script `pnpm test:lighthouse` uses configurable `PLAYWRIGHT_BASE_URL` (default `http://127.0.0.1:4173`)
- [x] `@lhci/cli` and `tsx` added as dev dependencies
- [x] Both form factors pass for all routes