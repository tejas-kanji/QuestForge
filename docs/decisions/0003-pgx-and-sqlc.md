# 0003. Use pgx and sqlc for database access

- Status: accepted (amended by [0008](0008-backend-architecture.md))
- Source: `docs/specs/questforge-structure.md` §2 (Stack), §3.2 (`db/queries/`, `sqlc.yaml`), §5 (what lives in SQL vs Go)

## Context

The spec splits the work: constraints, uniqueness, foreign keys, indexes and row locks (`FOR UPDATE`, `SKIP LOCKED`) live in SQL; rules live in Go (§5). Each domain package's repository holds "sqlc calls" (§3.2).

The spec records the choice of `pgx` and `sqlc` but not why they were picked over alternatives.

## Decision

Use `pgx` as the Postgres driver and `sqlc` to generate Go code from the `.sql` files in `apps/api/db/queries/`.

## Consequences

- Queries are hand-written SQL; generated code is produced by `just gen` and never edited.
- Writes run in one transaction (structure §0 rule 2); `internal/platform` holds the transaction helper (§3.2, roadmap B05).
- `sqlc vet` runs in `just check` once `sqlc.yaml` exists.
