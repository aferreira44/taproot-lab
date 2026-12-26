# 01: Project scaffold, CI and deploy skeleton

**What to build:** A deployable skeleton of the lab. `/`, `/guide/taproot` and `/guide/descriptors` render as placeholder pages through React Router, on the agreed stack, with the full quality pipeline running in CI. See `.scratch/taproot-lab/spec.md` (Stack and Testing and CI sections).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Repo is a git repo; pnpm project on Vite + React + TypeScript (strict) + React Router, with Tailwind and shadcn set up
- [ ] The three routes render and navigate client-side
- [ ] ESLint, Prettier, Vitest and Playwright are configured, each with one passing smoke test
- [ ] `vercel.json` rewrites unknown paths to `index.html`, so a direct load of `/guide/taproot` works
- [ ] GitHub Actions runs lint, typecheck, tests and build
