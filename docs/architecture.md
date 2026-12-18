# Architecture

Summary of `docs/specs/questforge-structure.md` (§ numbers refer to it). The spec wins if they differ.

## Components

```
 Browser (apps/web, static files)        Tauri tray app (apps/desktop, same web build)
        │  cookie + CSRF                         │  Bearer token (OS keychain)
        └──────────────┬─────────────────────────┘
                       ▼   JSON over HTTPS, /v1, contracts/openapi.yaml
                 apps/api  (Go, chi)  ───────────►  Postgres
                 apps/api  (worker)   ───────────►  (same database)
```

| Part | Role |
|---|---|
| `apps/web` | Next.js 16 static export. Mission board, run panel, create quest, progress. Server data via TanStack Query; no business rules. (§2, §3.1) |
| `apps/desktop` | Tauri 2 shell around the web build; tray, notifications, mascot pop-up, hotkey, reminder agent. (§8) |
| `apps/api` (`cmd/api`) | HTTP server. Hexagonal and feature-first: `internal/<feature>/{domain,app,ports,adapters}`; server code generated from `openapi.yaml` into `internal/api`. (§3.2, ADR 0008) |
| `apps/api` (`cmd/worker`) | Same module, second binary: due-run creation, missed marking, reminder scheduling, cleanup. |
| Postgres | Single store. goose migrations, sqlc queries. |
| `contracts/openapi.yaml` | The only link between apps. |

## Data flow

1. The client calls `/v1/...`. Middleware resolves the session to a `user_id`; queries are always scoped by it. (§10)
2. A write opens one DB transaction in Go, applies rules, writes rows, commits. Retryable writes carry an `Idempotency-Key`.
3. The board (`GET /v1/board`) first ensures today's due runs exist, then reads lanes, next up and capacity. The worker calls the same `EnsureDueRuns`, so both paths are idempotent. (§7.1)
4. Errors are `{code, message, request_id}`.

## Auth and session model (§6, §10)

- Register creates a user with `is_authorized = false`; an admin approves before login works.
- Login creates a `sessions` row: random 256-bit token, only its hash stored. Web gets an `HttpOnly`, `Secure`, `SameSite=Lax` cookie, with cross-origin writes checked by `http.CrossOriginProtection` (no token); desktop sends `Authorization: Bearer`. Both resolve to the same row.
- Max 3 active sessions per user; the 4th login revokes the oldest (in one transaction). Idle and absolute expiry; logout revokes.
- Passwords: Argon2id (m=64MiB, t=3, p=4). Login and registration are rate limited per IP, with per-account backoff. CORS allows the web and Tauri origins only. Middleware order: ADR 0008.

## Run and event model (§1, §4, §7)

```
quests (the plan, steps jsonb)  ──due──►  quest_runs (one instance, steps_snapshot)  ──►  quest_events (append-only)
                                              unique (quest_id, period_start)               started, step_done, completed...
                                                       │
                                                       └──► reminders, xp_entries (one entry per source)
```

- `IsDue(quest, localDate)` and `PeriodFor` are pure Go functions. Runs exist only when due (no pre-generation). Editing a quest changes future runs; past snapshots stay.
- A missed recurring run is marked `missed` by the worker at period end and never duplicated onto the next day. Moving a run changes `board_date` only, not `period_start`.
- `RecordRunEvent` appends an event and updates the run's cached fields in one transaction. Active minutes come from event intervals.
- XP and streaks derive from runs and events; retries never double-award.

## Deployment (§9)

| Env | Runs |
|---|---|
| local | Docker Compose (`postgres`, later `api`, `worker`) + `bun dev` |
| staging | auto-deploy from `main`; api + worker as two processes; own DB and secrets |
| production | manual approval; the **same image digest**; api and worker separate services |

- One Docker image holds both binaries (two commands). Web `out/` goes to S3 + CloudFront. Desktop ships as a signed installer via GitHub Releases and the Tauri updater.
- Trunk-based, config via env/secrets manager, migrations before new code and backward compatible, so rollback means redeploying the previous image.
- `gate.yml` always runs and is the only required PR check.
