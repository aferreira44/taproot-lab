# Git worktrees (agents and humans)

Use **one checkout per branch**, all under the repo's hidden worktree directory, so every agent and editor session stays inside the same workspace root.

## Canonical directory

| Path                                   | Purpose                                            |
| -------------------------------------- | -------------------------------------------------- |
| `taproot-lab/` (repo root)             | Day-to-day: `main`, small fixes, PR prep           |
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

Open **the worktree folder** in your editor or agent session, not a copy elsewhere on disk.

## Rules for agents

1. **Never** run `git worktree add` outside `taproot-lab/.worktrees/`.
2. Before creating a worktree, run `git worktree list` and reuse an existing path on the same branch when possible.
3. One active implementation branch → one worktree path; do not nest worktrees inside another worktree.
4. Prefer the integration branch (`integration/<effort>`) plus ticket branches cut from it, matching `.scratch/<effort>/issues/`.
