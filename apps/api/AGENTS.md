# apps/api: local rules

Go module (API + worker). Read `docs/specs/questforge-structure.md` §3.2, §5, §6, §7, §10 first. Root `AGENTS.md` still applies.

## Layout

- `cmd/api/main.go` (HTTP server), `cmd/worker/main.go` (jobs). One module, one Docker image with both binaries.
- `internal/{auth,quest,run,planner,reminder,progress,analytics,httpapi,platform}`; `db/migrations`, `db/queries`; `sqlc.yaml`.
- Each domain package holds service (rules), repository (sqlc calls) and tests (`_test.go` beside the code).

## Rules

- Router is `chi`, DB is `pgx` + `sqlc`, handlers come from `oapi-codegen` on `contracts/openapi.yaml`. No ORM.
- `httpapi` is glue: decode, call service, map errors. Business rules live in domain services.
- Every write runs in the transaction helper in `internal/platform`. Retryable writes honour `Idempotency-Key`.
- Every query is scoped by `user_id` taken from the session middleware, never from the body or path.
- Errors leave the API as `{code, message, request_id}`. Wrap errors with context inside.
- Time comes from `platform/clock`, not `time.Now()`, in anything with rules. Store `timestamptz` (UTC); user-facing times are local time plus IANA zone.
- `quest_events` and `xp_entries` are append-only. Corrections are new rows.
- Logging with `log/slog`, structured, with the request ID. Never log passwords, tokens or full personal data.
- Config from env only. App role is least-privilege; migrations use a separate role.
- Migrations: goose, sequential `NNNNN_name.sql`, backward compatible (expand, then contract). Use the `new-migration` skill.
- New endpoints: use the `new-endpoint` skill. Never hand-edit `*.gen.go` or sqlc output.

## Tests

- Table-driven unit tests for rules (`IsDue`, planner, XP). Integration tests use Testcontainers (real Postgres).
- Always cover cross-user access denial and idempotent retry for writes. See structure §13.
- Run `just check` (go vet, go test, sqlc vet) before review.
