# 0004. Use goose for migrations

- Status: accepted (tool, from the spec); proposed (file naming, not yet confirmed)
- Source: `docs/specs/questforge-structure.md` §2 ("Migrations with `goose`"), §6 compatibility rule, §9 rules, §10; roadmap B04, S04

## Context

The spec requires migrations to run before the new code and stay backward compatible, so rollback means redeploying the previous image (§9). APIs and migrations follow expand-then-contract (§6). The app uses a least-privilege database role and migrations use a separate role (§10).

The spec names `goose` but not why, and does not say how migration files are named.

## Decision

1. Use `goose` with SQL migration files in `apps/api/db/migrations/` (spec).
2. **Proposed:** name files sequentially, `NNNNN_snake_case.sql`, created with `goose create <name> sql -s`. This was chosen during scaffolding, not in the spec; confirm or replace it in B04a.

## Consequences

- Expand-then-contract only: no destructive change ships with the code that stops using it.
- `just db-migrate` and `just db-reset` wrap goose locally; deploys run it as a pre-deploy step (S04).
