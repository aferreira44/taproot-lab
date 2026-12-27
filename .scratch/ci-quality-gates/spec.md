# CI quality gates

Status: ready-for-agent

## Problem Statement

A contributor opening a pull request gets one long, monolithic CI job, and the browser suite rebuilds the app inside Playwright, so the production build is produced twice and a slow or flaky browser failure hides whether lint, typecheck, unit tests or the build itself passed. Automated accessibility coverage only checks `/` and `/reference` in ad hoc tests, so build pages can regress without anyone noticing. There is also no Lighthouse gate for accessibility or best practices on mobile and desktop. Any new public route has to be remembered in several places.

## Solution

Split CI into a quality/build job and a browser QA job with artifact handoff. A single shared list of CI routes drives smoke tests, axe (light/dark), and Lighthouse. Public routes are `/`, `/reference`, and `/reference/build/*` per the Reference spec.

See `src/ci-routes.ts` for the canonical route list.