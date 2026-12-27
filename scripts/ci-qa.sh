#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

# chrome-launcher only probes standard Chrome paths, but CI installs Chromium
# through Playwright. Point Lighthouse at the same browser binary.
if [ -z "${CHROME_PATH:-}" ]; then
  CHROME_PATH="$(node -p "require('@playwright/test').chromium.executablePath()")"
  export CHROME_PATH
fi

node ./node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 &
PREVIEW_PID=$!
cleanup() {
  kill "$PREVIEW_PID" 2>/dev/null || true
  wait "$PREVIEW_PID" 2>/dev/null || true
}
trap cleanup EXIT

ready=0
for _ in $(seq 1 90); do
  if ! kill -0 "$PREVIEW_PID" 2>/dev/null; then
    echo "Preview server exited before becoming ready." >&2
    exit 1
  fi
  if curl -fsS -o /dev/null "http://127.0.0.1:4173/"; then
    ready=1
    break
  fi
  sleep 1
done
if [ "$ready" -ne 1 ]; then
  echo "Preview server did not become ready on http://127.0.0.1:4173." >&2
  exit 1
fi

export PLAYWRIGHT_PREVIEW_ONLY=1
export PLAYWRIGHT_EXTERNAL_SERVER=1
export PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173

pnpm exec playwright test
pnpm test:axe
pnpm test:lighthouse
