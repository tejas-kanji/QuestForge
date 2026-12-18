# QuestForge: agent guide

QuestForge is a personal planner that works like an RPG quest log: a daily mission board, quests that repeat, a planner that warns about unrealistic days, and reminders (web + Tauri desktop tray app). Go API + worker, Postgres, Next.js static export.

**Specs are the source of truth:** `docs/specs/questforge-structure.md` (what), `questforge-roadmap.md` (order), `questforge-design-spec.md` (look). If code and spec disagree, stop and ask.

## Repo map

```
apps/web/        Next.js 16 static export, TS strict, Tailwind v4, Bun, Biome   (own AGENTS.md)
apps/api/        Go module: cmd/{api,worker,migrate}, internal/<feature>, db/ (goose, sqlc) (own AGENTS.md)
apps/desktop/    Tauri 2 shell, builds from ../web/out                           (own AGENTS.md)
contracts/       openapi.yaml, the only link between apps
docs/specs/      the three specs + UI kit
docs/plans/      BACKLOG.md (task list) and one plan file per task ID
docs/decisions/  ADRs (MADR); docs/architecture.md overview
.claude/         skills and the reviewer agent
```

## Setup

1. Install: [just](https://github.com/casey/just), [lefthook](https://github.com/evilmartians/lefthook), Bun, Go, Docker. Later tasks also need `goose`, `sqlc`, `oapi-codegen`, `golangci-lint`.
2. `bun install` at the repo root (dev scripts types) and in `apps/web` (until the root workspace exists), then `lefthook install`.
3. Copy `.env.example` to `.env` when it exists. Never commit `.env*`.
4. `bun run dev` (or `just dev`) starts Postgres, runs migrations, then api, worker and web. See Commands.

## Commands

| Command | What it does |
|---|---|
| `bun run dev` / `just dev` | Postgres, migrations, then api + worker (air) and web. Flags: `--no-api --no-worker --no-web --desktop --reset-db` |
| `bun run start:local` / `just start` | full Compose stack built from source, waits for `/healthz`. Flags: `--down --logs` |
| `just check` | biome, `tsc --noEmit`, vitest, `go vet`, `go test ./...`, `sqlc vet`. **Must pass before review.** |
| `just gen` | openapi-typescript, oapi-codegen, sqlc generate |
| `just test` | unit and integration tests only |
| `just fmt` | biome format, gofmt |
| `just db-migrate` / `just db-reset` | goose up / drop and re-apply |

Steps for apps or tools that do not exist yet print `skip: ...` and succeed.
Dev scripts live in `scripts/*.ts` (Bun); `scripts/dev.{ps1,sh}` and `start.{ps1,sh}` only forward arguments. Needs `docker`, `bun`, `go`, `air`; `goose` once migrations exist. Missing tools print install hints.

## Coding rules (from structure §0 and §10)

1. All writes go through the Go API in one database transaction. The frontend never talks to the database.
2. Retryable writes take an `Idempotency-Key`.
3. Instants are `timestamptz` (UTC). User-facing times are local time plus the user's IANA zone.
4. `quest_events` and `xp_entries` are append-only. Corrections are new rows.
5. Every change ships with tests: unit tests for rules, integration tests against real Postgres.
6. Every query is scoped by `user_id` from the session, never from the request body.
7. Never log passwords, tokens or full personal data. Secrets only via env.
8. **Ask before** adding a dependency, changing `contracts/openapi.yaml` or the schema, or weakening a test.
9. Apps never import each other's code. They share only `contracts/openapi.yaml`.
10. No raw colours, fonts or user-facing strings in components: design tokens and `copy/` keys.
11. Business rules live in Go. The frontend calls the API; it never re-implements planner rules.
12. AI (later) only proposes. The user approves, then Go applies.
13. Migrations are backward compatible (expand, then contract). API stays under `/v1`, add fields, never rename.
14. Generated code (`schema.d.ts`, `*.gen.go`, sqlc output) is never edited by hand.

## Workflow

**One roadmap task ID at a time.** Pick work only from **"Ready now"** in `docs/plans/BACKLOG.md`. One task per session or worktree.

1. Write `docs/plans/<ID>.md` from `docs/plans/_template.md`: goal, files, tests, risks. Set the row to `in-progress`.
2. **Stop and wait for approval of the plan.**
3. Implement. Use the skills in `.claude/skills/` (`new-endpoint`, `new-migration`, `new-screen`).
4. `just check` passes.
5. Review: run the `reviewer` agent (`.claude/agents/reviewer.md`), fix real findings.
6. `finish-task` skill: set the row to `review` or `done`, recompute "Ready now", add follow-ups as new rows, add an ADR if you made a decision, update this file if a rule changed.

Backlog rules: **never delete rows**; add follow-ups as new rows; a task is done only when its tests pass and CI is green.

Cut order if behind and never-cut items: see the end of the roadmap.

## Style

- kebab-case file names, no barrel `index.ts`, no `src/` in web.
- Go: standard layout, errors wrapped with context, `slog`, table-driven tests, the `shared/kernel` clock instead of `time.Now()` in rules.
- Small commits, trunk-based, short branches. Do not commit unless asked.

## Docs

- [Architecture](docs/architecture.md)
- [Structure spec](docs/specs/questforge-structure.md) · [Roadmap](docs/specs/questforge-roadmap.md) · [Design spec](docs/specs/questforge-design-spec.md)
- [Backlog](docs/plans/BACKLOG.md) · [Plan template](docs/plans/_template.md)
- [Decisions (ADRs)](docs/decisions/README.md)
