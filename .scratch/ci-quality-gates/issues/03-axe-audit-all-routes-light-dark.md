# 03: Axe audit across CI routes in light and dark

**Status:** resolved

- [x] The audit iterates every route from the shared CI routes list
- [x] Each route is audited under emulated light and dark color schemes using browser color-scheme emulation, with no localStorage or cookie writes
- [x] Axe runs with WCAG 2 A/AA tags and fails with a report naming the route, scheme and violations
- [x] The audit runs as a step in the browser QA job against the downloaded production build served by the preview server
- [x] A local script runs the same audit against the preview server (`pnpm test:axe`, base URL `http://127.0.0.1:4173`)
- [x] The existing Playwright accessibility test keeps narrow-viewport overflow and keyboard coverage; duplicated single-route axe assertions removed
- [x] Accessibility violations on build pages fixed (`RunnableCode` scrollable `pre` keyboard-accessible)