# 0002. Use chi for the HTTP router

- Status: accepted (amended by [0008](0008-backend-architecture.md))
- Source: `docs/specs/questforge-structure.md` §2 (Stack: "Go, `chi`, `pgx`, `sqlc`, `oapi-codegen`")

## Context

The API is a Go HTTP server. Its handlers are generated from `contracts/openapi.yaml` with `oapi-codegen` (structure §2, §6).

The spec records the choice of `chi` but not the reason for it.

## Decision

Use `chi` as the HTTP router for `cmd/api`.

## Consequences

- Handlers are generated with `oapi-codegen` for chi; `internal/httpapi` holds that code plus the glue (structure §3.2).
- The middleware the roadmap asks for (request IDs B02b, error shape and idempotency B05, session B05c, CSRF B06c, rate limits B06a) is built on this router.
