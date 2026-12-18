# apps/api: local rules

Go module (API + worker + migrate). Read `docs/specs/questforge-structure.md` §3.2, §5, §6, §7, §10 and `docs/decisions/0008-backend-architecture.md` first. Root `AGENTS.md` still applies.

## Layout (hexagonal, feature-first, spec-first)

- `cmd/{api,worker,migrate}/main.go`: wiring only (config, pool, adapters, router). No globals, no DI framework. One module, one Docker image with all three binaries.
- `internal/<feature>/` for `auth`, `quest`, `run`, `planner`, `reminder`, `progression`, `analytics`, each with:
  - `domain/`: entities, rules, errors. No HTTP or SQL imports.
  - `app/`: one use case per file: load, rule, save, emit event.
  - `ports/`: interfaces the app needs (repos, hasher, mailer, events).
  - `adapters/http/`: implements the oapi-codegen `StrictServerInterface`; maps domain errors to status codes.
  - `adapters/postgres/`: implements the repos with sqlc. Other adapters as needed (argon2, email).
- `internal/api/`: oapi-codegen output from `contracts/openapi.yaml`. Never edited by hand.
- `internal/shared/{kernel,events}`: ids, clock, pagination; in-process event bus + Postgres outbox.
- `internal/platform/`: `config`, `logging` (slog), `database` (pgx pool, tx helper), `security`, `featureflags`, `observability`, `httpserver/{server,router,errors,middleware}`.
- `db/{migrations,queries,sqlc}`; `sqlc.yaml` at the module root; `test/{integration,e2e}`.

## Rules

- **Features never import each other's internals.** They talk through ports and events.
- **No packages named `utils` or `common`.**
- **Never return DB rows directly.** Map them to API DTOs in the http adapter.
- **Contract first:** change `contracts/openapi.yaml`, then generate, then implement.
- **`domain/` imports no HTTP and no SQL packages.**
- Router is `chi`, DB is `pgx` + `sqlc`, server code comes from `oapi-codegen`. No ORM.
- Adapters are glue: decode, call the use case, map errors. Business rules live in `domain/` and `app/`.
- Middleware order and limits (body 256KB, auth 64KB, timeouts, rate limits) are in ADR 0008. Text fields get `maxLength` in the contract (title 120, description 20000) and are also checked in the domain until the validator (H08) exists. Lists return summaries with cursor pagination (default 50, max 100).
- Every write runs in the transaction helper in `internal/platform/database`. Retryable writes honour `Idempotency-Key`. Events are saved with the state in the same transaction (outbox).
- Every query is scoped by `user_id` taken from the session middleware, never from the body or path.
- Errors leave the API as `{code, message, request_id}`, including middleware errors (413, 429, 401, panics). Wrap errors with context inside.
- Time comes from the `shared/kernel` clock, not `time.Now()`, in anything with rules. Store `timestamptz` (UTC); user-facing times are local time plus IANA zone.
- `quest_events` and `xp_entries` are append-only. Corrections are new rows.
- Logging with `log/slog`, structured, with the request ID. Never log passwords, tokens or full personal data.
- Config from env only. App role is least-privilege; migrations use a separate role.
- Migrations: goose, sequential `NNNNN_name.sql`, backward compatible (expand, then contract). Use the `new-migration` skill.
- New endpoints: use the `new-endpoint` skill. Never hand-edit `*.gen.go` or sqlc output.

## Tests

- Table-driven unit tests for rules (`IsDue`, planner, XP). Integration tests use Testcontainers (real Postgres).
- Always cover cross-user access denial and idempotent retry for writes. See structure §13.
- Run `just check` (go vet, go test, sqlc vet) before review.
