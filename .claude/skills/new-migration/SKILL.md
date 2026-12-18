---
name: new-migration
description: Add a goose database migration for QuestForge, then regenerate sqlc and test it. Use for any schema change (tables, columns, constraints, indexes).
---

# New migration

Spec: `docs/specs/questforge-structure.md` §4 (data model), §5 (SQL vs Go, key indexes), §9 (migration rules).

1. **Ask before changing the schema** (AGENTS.md rule 8). Say which table and why; cite the spec section.
2. Create the file: `goose -dir apps/api/db/migrations create <snake_case_name> sql -s`. Names are sequential: `NNNNN_snake_case_name.sql` (for example `00003_create_quests.sql`). One concern per file.
3. Write `-- +goose Up` and `-- +goose Down`. Use `timestamptz` for instants, `uuid default gen_random_uuid()` for ids, check constraints and foreign keys per the spec, and the indexes listed in §5. `quest_events` and `xp_entries` are append-only: no update paths.
4. Migrations must be backward compatible (expand, then contract): add nullable or defaulted columns first, backfill, and drop in a later migration. Never rename in one step, so rolling back means redeploying the previous image.
5. Add or update sqlc queries in `apps/api/db/queries/`, then `just gen` (runs `sqlc generate`).
6. Test: `just db-reset` applies all migrations from scratch; add or extend integration tests (Testcontainers) for constraints you added (uniqueness, checks, cascades).
7. `just check` must pass. Then run the `reviewer` agent and the `finish-task` skill.
