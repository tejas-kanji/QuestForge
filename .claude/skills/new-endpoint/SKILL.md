---
name: new-endpoint
description: Add or change an API endpoint in QuestForge, from contracts/openapi.yaml through sqlc query, service, handler and integration test. Use for any task that adds a /v1 route.
---

# New endpoint

Follow in order. Spec: `docs/specs/questforge-structure.md` §6 (operations), §10 (security), §13 (tests).

1. Read `docs/plans/<ID>.md` (approved plan) and the endpoint's entry in structure §6. Confirm the task is in "Ready now".
2. **Contract first. Ask before editing `contracts/openapi.yaml`** (AGENTS.md rule 8). Add the path under `/v1`, request/response schemas with `maxLength` on text fields (title 120, description 20000), list endpoints as summaries with cursor pagination (default 50, max 100), the `{code, message, request_id}` error shape, and the `Idempotency-Key` header on retryable writes. Only add fields to existing responses; never rename.
3. Run `just gen` (TS types, Go server interface in `internal/api`). Never hand-edit generated files.
4. Write the SQL in `apps/api/db/queries/<feature>.sql`, then `sqlc generate` (part of `just gen`, output in `db/sqlc`). Every query takes `user_id` from the session, never from the request body.
5. Implement in `apps/api/internal/<feature>/`: rules in `domain/`, one use case per file in `app/` (load → rule → save → emit event), interfaces in `ports/`, sqlc repos in `adapters/postgres/`. Writes run inside the transaction helper in `internal/platform/database`; retryable writes honour the idempotency key; time comes from the `shared/kernel` clock.
6. Implement the handler in `adapters/http/` (implements the generated `StrictServerInterface`) as glue only: call the use case, map domain errors to status and the error shape, map results to API DTOs (never return DB rows). No business rules here.
7. Tests, beside the code:
   - unit tests for the rule (table-driven);
   - an integration test against real Postgres (Testcontainers) covering success, validation errors, idempotent retry (if a write), and **cross-user access denied** (user A cannot touch user B's data).
8. `just check` must pass. Then run the `reviewer` agent and the `finish-task` skill.
