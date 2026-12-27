# 02: Split CI build and QA jobs with artifact handoff

**What to build:** CI runs a quality/build job and a browser QA job with production build artifact handoff.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] CI has a quality/build job running lint, typecheck, unit tests, build and build output tests
- [x] The quality job uploads the production build as a workflow artifact with short retention and no secrets
- [x] CI has a QA job that depends on the quality job, downloads the artifact and runs the existing Playwright suite
- [x] The Playwright web server serves the already-built production preview on a fixed local port instead of building on startup (QA via `PLAYWRIGHT_PREVIEW_ONLY` / external preview)
- [x] The QA job starts or waits for the preview server before running browser tests
- [x] The local end-to-end script builds first and then runs Playwright from a clean checkout (`pnpm test:e2e` unchanged)
- [x] Existing Playwright tests still pass in the QA job
- [x] The workflow declares read-only repository permissions and per-job timeouts
- [x] Existing branch triggers and concurrency cancellation behavior are preserved
- [x] The pnpm version continues to come from the project's package manager declaration