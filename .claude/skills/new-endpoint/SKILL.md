---
name: new-endpoint
description: Add or change an API endpoint in QuestForge, from contracts/openapi.yaml through sqlc query, service, handler and integration test. Use for any task that adds a /v1 route.
---

# New endpoint

Follow in order. Spec: `docs/specs/questforge-structure.md` §6 (operations), §10 (security), §13 (tests).

1. Read `docs/plans/<ID>.md` (approved plan) and the endpoint's entry in structure §6. Confirm the task is in "Ready now".
2. **Ask before editing `contracts/openapi.yaml`** (AGENTS.md rule 8). Add the path under `/v1`, request/response schemas, the `{code, message, request_id}` error shape, and the `Idempotency-Key` header on retryable writes. Only add fields to existing responses; never rename.
3. Run `just gen` (TS types, Go server interface). Never hand-edit generated files.
4. Write the SQL in `apps/api/db/queries/<domain>.sql`, then `sqlc generate` (part of `just gen`). Every query takes `user_id` from the session, never from the request body.
5. Implement the rule in `apps/api/internal/<domain>/` (service holds the rules, repository wraps sqlc). Writes run inside the transaction helper in `internal/platform`; retryable writes honour the idempotency key; time comes from `platform/clock`.
6. Implement the handler in `apps/api/internal/httpapi/` as glue only: decode, call the service, map errors to the error shape. No business rules here.
7. Tests, beside the code:
   - unit tests for the rule (table-driven);
   - an integration test against real Postgres (Testcontainers) covering success, validation errors, idempotent retry (if a write), and **cross-user access denied** (user A cannot touch user B's data).
8. `just check` must pass. Then run the `reviewer` agent and the `finish-task` skill.
