# Git worktrees (agents and humans)

Use **one checkout per branch**, all under the repo’s hidden worktree directory. That keeps Cursor, OpenCode, and terminal agents inside the same workspace root.

## Canonical directory

| Path | Purpose |
|------|---------|
| `taproot-lab/` (repo root) | Day-to-day: `main`, small fixes, PR prep |
| `taproot-lab/.worktrees/<short-name>/` | Isolated branches (features, integration, tickets) |

`.worktrees/` is listed in `.gitignore` so worktree contents are never committed by mistake.

Verify before adding:

```bash
git check-ignore -q .worktrees && echo "ok"
```

## Commands

From the repo root (`taproot-lab/`):

```bash
# New branch from main
git fetch origin
git worktree add .worktrees/my-feature -b ticket/NN-slug origin/main

# Existing branch (e.g. integration line)
git worktree add .worktrees/reference-page integration/reference-page

# List / remove when done
git worktree list
git worktree remove .worktrees/my-feature   # after merge or abandon
```

Open **the worktree folder** in Cursor or OpenCode (File → Open Folder → `.worktrees/reference-page`), not a copy under `~/.grok` or `~/.local/share/opencode`.

## Rules for agents

1. **Never** run `git worktree add` outside `taproot-lab/.worktrees/` (no paths under `~/.grok/build-desktop/worktrees/`, `~/.local/share/opencode/worktree/`, or other home-directory locations).
2. Before creating a worktree, run `git worktree list` and reuse an existing path on the same branch when possible.
3. One active implementation branch → one worktree path; do not nest worktrees inside another worktree.
4. Prefer the integration branch (`integration/<effort>`) plus ticket branches cut from it, matching `.scratch/<effort>/issues/`.

## Cursor / Grok Build automatic worktrees

Cursor may create linked checkouts under `~/.grok/build-desktop/worktrees/<repo>/` for cloud or isolated agent runs. There is **no documented user setting** in this repo to redirect that path to `.worktrees/`.

**Workaround:** treat those directories as ephemeral. Move real work to a project-local worktree (commands above), commit there, then remove the external worktree:

```bash
git worktree list
git worktree remove ~/.grok/build-desktop/worktrees/taproot-lab/<id>   # when clean or after reconciling
```

Project rules in `AGENTS.md` and this file take precedence over generic “create a worktree anywhere” skills.

## OpenCode

OpenCode stores agent worktrees under `~/.local/share/opencode/worktree/` by default. A search of `~/.config/opencode/opencode.jsonc` (and common config paths) found **no `worktree` path override** key.

**Workaround:** clone or attach the session to `taproot-lab/.worktrees/<name>` manually, or run `git worktree add` from the main repo before starting OpenCode in that directory.

## Current integration worktree

Reference page effort:

- Branch: `integration/reference-page`
- Path: `.worktrees/reference-page`
- Spec: `.scratch/reference-page/spec.md`