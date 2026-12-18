# 0008. Backend architecture, middleware stack and API limits

- Status: accepted (server timeouts, `db/sqlc` location and the dependency list: proposed, confirm at first use)
- Source: user request of 2026-12-19 (plan `docs/plans/A01-2026-12-19.md`); amends `docs/specs/questforge-structure.md` §3.2, §6, §10
- Amends: [0002](0002-chi-router.md) (generated code lives in `internal/api`, not `internal/httpapi`) and [0003](0003-pgx-and-sqlc.md) (sqlc is wrapped per feature in `adapters/postgres`, not in a `repository` inside the domain package)

## Context

The first skeleton (B02a) groups code per domain with a service and a repository, and puts generated handlers in `internal/httpapi`. That mixes HTTP, SQL and rules, and does not say where cross-feature communication, events or middleware go. The API also needs fixed security, size and capacity limits before the first endpoint is written.

## Decision

### 1. Architecture: hexagonal (ports and adapters), feature-first, spec-first

```
apps/api/
├─ cmd/{api,worker,migrate}/main.go   wiring only: config, pool, adapters, router. No globals, no DI framework
├─ internal/
│  ├─ auth/ quest/ run/ planner/ reminder/ progression/ analytics/     one folder per feature, each with:
│  │   ├─ domain/             entities, rules, errors. No HTTP or SQL imports
│  │   ├─ app/                one use case per file: load → rule → save → emit event
│  │   ├─ ports/              interfaces the app needs: repos, hasher, mailer, events
│  │   └─ adapters/
│  │       ├─ http/           implements the oapi-codegen StrictServerInterface; maps domain errors to status codes
│  │       ├─ postgres/       implements the repos with sqlc
│  │       └─ …               others as needed (argon2, email)
│  ├─ api/                    oapi-codegen output (types, chi-server, strict-server) from contracts/openapi.yaml. Never edited by hand
│  ├─ shared/
│  │   ├─ kernel/             ids, clock, pagination
│  │   └─ events/             in-process event bus + Postgres outbox
│  └─ platform/
│      ├─ config/  logging/ (slog)  security/  featureflags/  observability/
│      ├─ database/           pgx pool, transaction helper; optional simple protocol for a transaction pooler
│      └─ httpserver/{server,router,errors,middleware/}
├─ db/{migrations (goose), queries (per feature), sqlc (generated)}    sqlc.yaml stays at apps/api/sqlc.yaml
└─ test/{integration,e2e}
```

Rules:

1. Features never import each other's internals. They talk through ports and events.
2. `domain/` imports no HTTP and no SQL packages.
3. No packages named `utils` or `common`.
4. Never return DB rows directly. Map to API DTOs in the http adapter.
5. Spec-first: change `contracts/openapi.yaml` first, then generate, then implement.
6. Frontend: `openapi-typescript` + `openapi-fetch` from the same spec. No Zod for API types; Zod only for forms.

### 2. Middleware stack

Outermost first. Library names are the proposed source; each needs approval at first use (root `AGENTS.md` rule 8).

| # | Middleware | Source | Notes |
|---|---|---|---|
| 0 | OpenTelemetry metrics and tracing | `otelhttp` | Outermost, so 401/413/429 are measured. Post-v1 (S10) |
| 1 | Recoverer | chi `middleware.Recoverer` | Panic becomes a 500 in `{code, message, request_id}`. Runs before RequestID, so a panic log has no request ID; swap if that matters |
| 2 | RequestID | chi `middleware.RequestID` | Same ID in logs and error bodies |
| 3 | RealIP | chi `middleware.RealIP`, wrapped by us | chi trusts any peer. Our wrapper applies it only when `RemoteAddr` is in the trusted proxy CIDRs from config |
| 4 | Request logger | `slog` (httplog or own wrapper) | Method, path, status, duration, request ID. Never headers with tokens or bodies |
| 5 | Timeout | chi `middleware.Timeout` | Per-request, 25s (proposed). Plus `http.Server`: `ReadHeaderTimeout` 5s, `ReadTimeout` 15s, `WriteTimeout` 30s, `IdleTimeout` 120s (proposed), `MaxHeaderBytes` 64KB |
| 6 | BodyLimit | `http.MaxBytesReader` (own) | Global 256KB, auth routes 64KB, per-route override up to 1MB. 413 on exceed. Never accept gzipped request bodies (reject `Content-Encoding`) |
| 7 | CORS | `go-chi/cors` | Only the web origin and the Tauri origin. Before rate limit and auth so preflights are not 401/429 |
| 8 | Security headers | own | HSTS, `X-Content-Type-Options: nosniff`, frame deny, referrer policy, CSP |
| 9 | Rate limiting | `go-chi/httprate` | See §3 |
| 10 | RequireAuth | own | Session cookie or bearer token to user in ctx; 401 otherwise |
| 11 | CSRF | Go `http.CrossOriginProtection` | Header-based (`Sec-Fetch-Site`, `Origin`), no token. Trusted origins: web and Tauri. Cookie stays `SameSite=Lax` for clients that send neither header |
| 12 | OpenAPI request validator | oapi-codegen `nethttp-middleware` | Errors mapped to `{code, message, request_id}`. Post-v1 (H08); until then the domain enforces limits |
| 13 | Compress(5) | chi `middleware.Compress` | JSON and text responses over about 1KB. Post-v1 or cut (B02h) |

Health probes (`/healthz`, `/readyz`) are served by the router before the auth, CSRF and validator layers.

### 3. Login protection and password hashing

- IP limit: about 20 login attempts per IP per 10 minutes (`httprate`); registration is limited the same way.
- Per-account backoff after failures: 30s, then 60s, then doubling, capped at 15 minutes. No hard 24h lockouts. State is stored in Postgres (schema change, needs approval at B06d).
- Both checks run before any hashing.
- CAPTCHA after 5 failures and an email alert are post-v1 (B06e): they need a vendor and a mailer port.
- Argon2id via `golang.org/x/crypto/argon2`: m=64MiB, t=3, p=4, 16-byte salt, 32-byte key, stored as a PHC string. Rehash on login when the stored parameters are outdated. A semaphore limits concurrent hashes to 4 to 8 (peak memory is 64MiB times the limit, so size the host for it). Benchmark to 100 to 300ms on production hardware before fixing the parameters.

### 4. Capacity and API limits (also in structure §6)

- OpenAPI `maxLength`: quest title 120, description 20000. The database mirrors them with `char_length` checks (schema change, approval at B04c).
- List endpoints return summaries, not full objects.
- Cursor pagination: default limit 50, maximum 100.
- Expected sizes: requests well under 64KB (20000 characters of UTF-8 can reach 80KB, covered by the 256KB global cap); list pages about 5 to 60KB after gzip.

### 5. Database connection

`pgx` pool with a helper for transactions (structure §0 rule 2). Simple protocol is a config flag, off by default, for use behind a transaction pooler (for example Supabase). The worker (`SKIP LOCKED`) must use a direct connection. Structure §9 currently names AWS managed Postgres, so this flag is optional until the target is confirmed.

## Consequences

- B02a and B02d are rework: B02i moves the skeleton to this layout. New rows B02f to B02i, B04e, B05d, B05e, B06d, B06e, H08, S10 are in the backlog.
- B09 now precedes the auth endpoints (contract first); B06a depends on it.
- Event emission uses an outbox table (B04e, schema change) so a use case saves state and event in one transaction.
- Libraries needing approval when first added: chi, go-chi/cors, go-chi/httprate, oapi-codegen and its nethttp-middleware, golang.org/x/crypto, otelhttp, pgx.
- ADRs 0002 and 0003 stay as written; their status lines point here.
