## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the default five canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.

### Frontend

When planning, building, or reviewing UI in `apps/desktop`, apply `web-design-guidelines`, `vercel-composition-patterns`, and `vercel-react-best-practices` (client-side React 18 only; skip React 19 and Next.js/RSC rules).

### Commits

Use Conventional Commits (`type(scope): imperative English summary` — e.g. `feat(core): ...`, `fix(desktop): ...`, `docs: ...`, `chore(tooling): ...`) with types `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`. Group logically distinct changes into separate atomic commits.
