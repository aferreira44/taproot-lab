## Agent skills

### Issue tracker

Issues are tracked as local markdown under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Git worktrees

Use only `taproot-lab/.worktrees/` for linked checkouts. Do not create worktrees under `~/.grok` or `~/.local/share/opencode`. See `docs/agents/worktrees.md`.
