# Backlog

The single task list for QuestForge. Derived from `docs/specs/questforge-roadmap.md` (Phases 1 and 2), with large tasks split and the missing folders and tooling added as tasks. Spec sections: `docs/specs/questforge-structure.md` ("structure §x").

## Rules

1. **Pick work only from "Ready now".** One task per session or worktree.
2. Plan first: write `docs/plans/<ID>.md` from `_template.md`, set the row to `in-progress`, and wait for approval.
3. On finishing, set the row to `review` or `done`, **recompute "Ready now"** (a row is ready when everything in "Depends on" is `done`), and add follow-ups as **new rows**.
4. **Never delete rows.** Never reuse an ID.
5. Status values: `blocked` · `ready` · `in-progress` · `review` · `done`. Sizes: S, M (L tasks are split, e.g. `B06a`, `B06b`).

## 1. Ready now

Last recomputed: 2026-12-19 (B02i done; A01 done: backend architecture, ADR 0008; reviewer found no blockers, 4 doc nits fixed).

| Lane | ID | Task | Why it is unblocked |
|---|---|---|---|
| infra | **B01a** | Root `package.json` with Bun workspaces | Depends only on A00 (done) |
| api | **B02e** | Cross-platform air config (follow-up from B02d review) | B02d is done |
| api | **B02b** | Config from env (`platform/config`) and logging (`platform/logging`) | B02i is done |
| api | **B02c** | Graceful shutdown; `shared/kernel` clock | B02i is done |
| infra | **B03a** | Multi-stage Dockerfile (api, worker, migrate) | B02i is done |
| api | **B04a** | goose + sqlc tooling | B02i is done |
| api | **B05e** | Cursor pagination in `shared/kernel` | B02i is done |
| infra | **B09** | OpenAPI auth contract + codegen wiring (tooling needs approval) | B02i is done |
| infra | **B10c** | `desktop.yml` stub (was left `blocked` though B01d is done) | B01d is done |
| infra | **B01h** | `scripts/` hardening (follow-up from B01f review) | B01f is done |

Next to unlock: B01b and F01 (after B01a); B02f then B02g/B02h (after B02b); B05a (after B02b and B04a), B03b (after B02b).

**Post-v1 (stay blocked or wait for spare time):** H08 validator, B02h compression, B06e CAPTCHA and email alert, S10 OpenTelemetry. They do not fit the week; v1 enforces length limits in the domain.

## 2. In progress / Review

| ID | Status | Owner / session | Plan file |
|---|---|---|---|

## 3. Full table

| ID | Task | Lane | Size | Depends on | Status | Done when | Plan file |
|---|---|---|---|---|---|---|---|
| A00 | Agent and workflow scaffolding (AGENTS.md, justfile, hooks, skills, reviewer, docs) | infra | M | none | done | `just --list` works; files per scaffolding plan exist | none |
| A01 | Adopt backend architecture and middleware standards: ADR 0008, specs, api AGENTS.md, backlog (docs only) | infra | M | A00 | done | docs updated; ADR 0008 and plan reviewed; no code | docs/plans/A01-2026-12-19.md |
| B01a | Root `package.json` with Bun workspaces (`apps/web`, `apps/desktop`) | infra | S | A00 | ready | `bun install` at root works; web scripts still run | none |
| B01b | Install lefthook and verify the pre-commit hooks | infra | S | B01a | blocked | `lefthook install` done; a staged bad file is rejected in under 10 s | none |
| B01c | `apps/api` folder (AGENTS.md only) | infra | S | A00 | done | folder and `apps/api/AGENTS.md` exist | none |
| B01d | `apps/desktop` folder (AGENTS.md only) | infra | S | A00 | done | folder and `apps/desktop/AGENTS.md` exist | none |
| B01e | `contracts/` stub and `docs/decisions/` | infra | S | A00 | done | `contracts/openapi.yaml` and ADRs 0001-0006 exist | none |
| B01f | Unified cross-platform `dev` and `start` scripts (Bun TS, `.ps1`/`.sh` wrappers, justfile wired) | infra | M | A00 | done | `bun scripts/dev.ts --help` and `start.ts --help` work; scripts type-check; `just check` passes; `.sh` pass `bash -n` | docs/plans/B01f.md |
| B01g | Verify `scripts/dev.ts` and `start.ts` end to end on a machine with Docker, air and goose; move script type-check into the workspace after B01a | infra | S | B01f, B01a, B03c | blocked | `bun run dev` brings up postgres, api, worker, web; Ctrl+C leaves no processes; `start.ts` reaches `/healthz` | none |
| B01h | Harden `scripts/` (B01f review nits): goose missing = skip per plan or update plan; accurate skip message; drain or ignore stderr in quiet `run`; parse compose JSON health instead of string match; unit test `withoutSecrets`; simplify `--logs` | infra | S | B01f | ready | nits fixed; `bun test ./scripts/` covers `withoutSecrets` | none |
| B02j | Tighten `test/arch`: no `app/` or `ports/` imports of `adapters/`; forbid go-chi, `internal/api` and `internal/platform` in `domain/` (follow-up from B02i review; do when real code lands) | api | S | B02i | blocked | arch test covers in-feature layering | none |
| B02e | Cross-platform air config: `.air.toml` and `.air.worker.toml` use `.exe` paths, which breaks on Linux/macOS | api | S | B02d | ready | `air` runs on Windows and POSIX | none |
| B02d | Minimal API server with `/healthz` and a signal-aware worker so `bun run dev` stays up **Rework: health handler moves to `platform/httpserver`, see B02i** | api | S | B02a, B01f | done | `curl /healthz` returns 200 under `air`; `go vet` and `go test` pass | docs/plans/B02d.md |
| B02a | `go.mod`, `cmd/api`, `cmd/worker`, `internal/*` skeletons **Rework: re-layout per ADR 0008, see B02i** | api | S | B01c | done | `go build ./...` and `go vet ./...` pass | docs/plans/B02a.md |
| B02i | Re-layout `apps/api` to ADR 0008 (rework of B02a and B02d): rename `progress` to `progression`, drop `httpapi`, add `internal/api`, `shared`, per-feature subfolders, `cmd/migrate` stub; health handler in `platform/httpserver` | api | S | B02a, B02d, A01 | done | `go build`, `go vet`, `go test ./...` pass; `/healthz` still 200 | docs/plans/B02i.md |
| B02b | Config from env in `platform/config`; structured logging in `platform/logging` (module path `github.com/LordTejas/questforge/apps/api` confirmed; replace `API_PORT` read). Request IDs move to B02f | api | S | B02a, B02i | ready | unit tests for config and logging pass | none |
| B02f | Base middleware: Recoverer, RequestID, RealIP wrapper (trusted proxy CIDRs only), slog logger, Timeout + server timeouts, BodyLimit, security headers; errors in `{code, message, request_id}` | api | M | B02b | blocked | tests: panic gives 500 JSON, 413 over limit and on gzip body, spoofed `X-Forwarded-For` ignored from untrusted peer, headers present | none |
| B02g | CORS (go-chi/cors): web and Tauri origins only | api | S | B02f | blocked | preflight allowed for the two origins, denied otherwise | none |
| B02h | Response compression, Compress(5), JSON/text over about 1KB (**post-v1 unless Day 1-2 finish early**) | api | S | B02f | blocked | gzip only above threshold; request bodies never decompressed | none |
| B02c | Graceful shutdown; clock in `shared/kernel` (include: `srv.Close()` fallback when `Shutdown` times out, so deferred cleanup runs) | api | S | B02a, B02i | ready | shutdown test passes; fake clock used in a test | none |
| B03a | Multi-stage Dockerfile (distroless; api, worker and migrate binaries) | infra | S | B02a, B02i | ready | `docker build` succeeds; image runs `api` and `worker` | none |
| B03b | `/readyz` endpoint (`/healthz` already done by B02d) | api | S | B02b | blocked | readiness fails when DB is down; tests pass | none |
| B03c | Compose `api` and `worker` services (postgres already in compose) | infra | S | B03a, B03b, B04a | blocked | `docker compose up` starts postgres, api, worker healthy | none |
| B04a | goose + sqlc tooling, `sqlc.yaml` at module root, output in `db/sqlc`, queries in `db/queries/<feature>.sql`, `just db-*` live | api | S | B02a, B02i | ready | `just db-migrate` runs; `sqlc vet` passes; migration file naming in ADR 0004 confirmed or replaced | none |
| B04b | Migrations: identity and availability tables (structure §4.1-4.2) | api | M | B04a | blocked | tables, constraints, indexes applied; constraint tests pass | none |
| B04c | Migrations: quests, quest_runs, quest_events (§4.3-4.5, §5 indexes); `char_length` checks for title (120) and description (20000) | api | M | B04b | blocked | unique `(quest_id, period_start)` and checks tested | none |
| B04d | Migrations: reminders and progress/XP (§4.6-4.7) | api | M | B04c | blocked | tables applied; unique XP source key tested | none |
| B04e | Migration: `outbox` table for `shared/events` (**schema change, needs approval**) | api | S | B04b | blocked | applied; constraint tests | none |
| B05a | Transaction helper (`platform/database`); error shape `{code, message, request_id}` (`platform/httpserver/errors`) | api | S | B02b, B04a | blocked | rollback test; error JSON test | none |
| B05b | Idempotency-key middleware | api | S | B05a, B04c | blocked | same key twice applies once (test) | none |
| B05c | RequireAuth middleware: `user_id`-from-session (cookie or bearer) | api | M | B05a, B04b | blocked | both transports resolve the same session; tests | none |
| B05d | `shared/events`: in-process bus + outbox publisher in the worker | api | M | B04e, B05a | blocked | event saved in same tx, delivered once (test) | none |
| B05e | `shared/kernel` cursor pagination (default 50, max 100) | api | S | B02i | ready | limit clamp and cursor round-trip tests | none |
| B06a | Register (pending approval), login, logout; Argon2id (m=64MiB, t=3, p=4, PHC, rehash, semaphore 4-8) | api | M | B04b, B05a, B09 | blocked | unapproved user cannot log in; hash params and rehash tests; benchmark noted | none |
| B06b | `GET /me`, settings, session list and revoke, max 3 sessions | api | M | B06a, B05c | blocked | 4th login revokes the oldest (test) | none |
| B06c | CSRF for cookie-authenticated writes via `http.CrossOriginProtection` (no token; trusted origins web + Tauri) | api | S | B06a | blocked | cross-origin write from an untrusted origin is rejected; bearer and trusted origins unaffected | none |
| B06d | Login protection: IP limit (about 20 per 10 min, httprate), per-account backoff 30s, 60s, doubling, cap 15 min, checked before hashing; no 24h lockout; failure state in Postgres (**schema change, needs approval**) | api | M | B06a, B02f | blocked | backoff sequence test with fake clock; no hashing on a rejected attempt | none |
| B06e | CAPTCHA after 5 failures and email alert (**post-v1**; needs vendor, mailer port, dependency approval) | api | M | B06d | blocked | decision recorded; implemented after v1 | none |
| B07 | Admin approve user; seed admin from env | api | S | B06a | blocked | approve flow test; seed is idempotent | none |
| B08 | Testcontainers; integration tests for auth and session eviction | api | M | B06b | blocked | tests run green in CI | none |
| B09 | `openapi.yaml` auth endpoints first (contract before B06a): `maxLength`, pagination, error shape; oapi-codegen into `internal/api` and openapi-typescript wired into `just gen` | infra | M | B02i | ready | `just gen` produces Go and TS; no diff in CI | none |
| B10a | `api.yml`: golangci-lint, test, build image | infra | S | B03a, B08 | blocked | workflow green on a PR | none |
| B10b | `web.yml`: Biome, tsc, Vitest, build | infra | S | F01 | blocked | workflow green on a PR | none |
| B10c | `desktop.yml` stub | infra | S | B01d | ready | workflow runs (stub) | none |
| B10d | `gate.yml` always-run required check; path filters; Gitleaks | infra | S | B10a, B10b, B10c | blocked | path-skipped PR still mergeable; secret scan runs | none |
| B11 | `SaveQuest` with validated steps JSON and due run (one transaction); all kinds; length limits enforced in the domain (validator is post-v1); list endpoints use B05e | api | M | B06b, B04c, B05e | blocked | one-time, recurring, continuous, sub-quest saved; tests | none |
| B12 | Recurrence: `IsDue` and `PeriodFor` | api | M | B04c | blocked | table-driven tests for every repeat type (structure §13) | none |
| B13 | `EnsureDueRuns(user, date)` idempotent; worker and `GET /board` call it | api | M | B11, B12 | blocked | worker and board create one run (test) | none |
| B14 | Worker job: mark unfinished recurring runs `missed` | api | S | B13 | blocked | missed run not duplicated; one-time stays open | none |
| B15 | Edit quest, `PATCH /runs/{id}`, pause, resume, complete, archive | api | M | B11 | blocked | edit does not change past snapshots | none |
| B16 | Tests: missed day, snapshots, quota, continuous, idempotency, cross-user denial | api | M | B13, B14, B15 | blocked | all listed tests pass | none |
| F01 | `apps/web` to structure §3.1 baseline: static export, `typedRoutes`, Vitest + MSW, Playwright config (scaffold exists; adds the delta) | web | M | B01a | blocked | `just check` runs biome, tsc, vitest; `next build` exports `out/` | none |
| F02a | Design tokens, Tailwind theme, `next/font`, `copy/en.ts` (tokens, theme and fonts done in F02c; only `copy/en.ts` remains) | web | S | F01 | blocked | tokens used by a sample component; no raw colours | none |
| F02c | Theme/token architecture "neon": primitives -> semantic -> Tailwind, fonts, `/tokens` dev page, token check script (refines F02a; F02a keeps `copy/en.ts`) | web | M | none | done | `just check` and `bun run build` pass; `/tokens` renders; check script rejects hex and primitives in components | docs/plans/F02c.md |
| F02d | After F01: confirm `/tokens` is a 404 in the static export; add Vitest fixture tests for `scripts/check-tokens.ts`; add a sample `components/ui` use of the tokens | web | S | F01, F02c | blocked | export has no `/tokens` page; fixture tests pass in `just check` | none |
| F02b | Cut-corner utilities; `components/ui` (button, cut-panel, chip, seg-meter, progress-bar) | web | M | F02a | blocked | component tests pass | none |
| F03 | `lib/api/client.ts` (cookie or bearer), Query provider, `AuthGate`, routes helper | web | M | B09, F01 | blocked | MSW test of auth gate redirects | none |
| F04 | Login, signup, pending-approval, settings screens | web | M | F02b, F03, B06b | blocked | component tests; works against real API | none |
| B17 | `GET /board`: lanes, next up, capacity, deadline bump, paused excluded | api | M | B13 | blocked | lane and capacity tests | none |
| B18 | `RecordRunEvent` (all event types), append-only, idempotent | api | M | B13, B05d | blocked | retry applies once; cached fields updated in same tx | none |
| B19 | Active minutes from event intervals; status transitions | api | S | B18 | blocked | interval tests | none |
| B20 | Move (changes `board_date` only) and skip; reminders follow | api | S | B18 | blocked | `period_start` unchanged (test) | none |
| B21 | Main quest: all sub-quests done returns the "complete, archive or add more" flag | api | S | B15 | blocked | flag test; never auto-completes | none |
| F05a | Mission board: lanes and quest cards with meters and progress | web | M | B17, F02b, F03 | blocked | component tests for lanes | none |
| F05b | Mission board: header stats, Next up banner, capacity bar | web | M | F05a | blocked | component tests | none |
| F06 | Run panel: steps, timer, Execute/Pause/Done, log progress, notes, event log | web | M | B18, F05a | blocked | component tests; steps tick via events | none |
| F07 | Defer (move) and skip actions; "attempted" | web | S | B20, F06 | blocked | component tests | none |
| B22 | Blocked times CRUD (crossing midnight) | api | S | B04b | blocked | midnight-crossing test | none |
| B23 | `POST /planner/check`: overlap, focus overlap, day over limit, deadline, buffer meter | api | M | B22 | blocked | rule tests incl. focus vs background | none |
| B24 | Board capacity warnings with movable candidates | api | S | B23, B17 | blocked | over-capacity test | none |
| B25 | Stale warnings (3+ moves, 7-day-old open run, expired) | api | S | B18 | blocked | warning tests | none |
| B26 | Overrun handling: +15 min knock-on effects | api | M | B18, B22 | blocked | knock-on test | none |
| F08a | Create quest: type, repeat, time, reminder, core fields | web | S | B11, F02b | blocked | form test with zod | none |
| F08b | Create quest: steps editor and collapsed advanced settings | web | M | F08a | blocked | step ids stable on reorder (test) | none |
| F09 | Planner check panel (debounced); inline warnings and "intended" confirmation | web | M | B23, F08a | blocked | MSW test of warnings | none |
| F10 | Blocked time settings screen | web | S | B22, F03 | blocked | component test | none |
| B27 | Reminders created and updated with run changes; quiet hours | api | M | B04d, B13, B18, B05d | blocked | reminder created in same tx; quiet-hours test | none |
| B28 | `GET /reminders/upcoming`, ack, snooze | api | S | B27 | blocked | tests incl. stale reminder after web completion | none |
| B29 | XP: full, partial, capped extra, main bonus; one entry per source; levels | api | M | B04d, B18, B05d | blocked | retry never double-awards | none |
| B30 | Streaks; rest days do not break them | api | S | B29 | blocked | streak tests | none |
| B31 | Analytics: cleared per day/week, XP over time, heatmap, on-time vs late, planned vs actual, time by tag | api | M | B18, B29 | blocked | query tests | none |
| F11 | Progress screen: tiles, heatmap, XP chart, planned vs actual | web | M | B31, F02b | blocked | component tests | none |
| F12 | Calendar view (simple week grid) | web | S | B28, F03 | blocked | component test | none |
| D01 | Tauri shell loading the static web build; bearer login, token in OS keychain | desktop | M | B01d, F03, B06b | blocked | login works; token not in localStorage | none |
| D02 | Tray app; windows closed when unused | desktop | S | D01 | blocked | tray shows; windows close | none |
| D03 | Reminder agent: sync on start, ~15 min, wake, network return; local cache | desktop | M | D01, B28 | blocked | sync tests (asleep, offline) | none |
| D04 | Windows toast with Execute, Defer, Skip | desktop | M | D03 | blocked | actions call the API | none |
| D05 | Mascot pop-up without focus steal; tone setting; mute | desktop | M | D04 | blocked | does not take focus | none |
| D06 | Full-screen and game detection; hold pop-ups | desktop | M | D04 | blocked | held during full-screen | none |
| D07 | Configurable global hotkey to quick-add; conflict warning | desktop | S | D01 | blocked | hotkey opens quick-add | none |
| D08 | Morning plan and evening wrap-up prompts | desktop | S | D03 | blocked | prompts at user times | none |
| D09 | Measure idle CPU and memory; record in README | desktop | S | D06 | blocked | numbers in README | none |
| H01 | Run every test in structure §13; fix failures | infra | M | B08, B16, B31 | blocked | all §13 tests pass | none |
| H02 | Playwright: log in, create quest, execute, tick steps, complete, see XP | web | M | F08a, F06 | blocked | e2e green in CI | none |
| H03 | Time zone and midnight checks with real data | api | S | B13 | blocked | checks documented and passing | none |
| H04 | Security pass: user scoping, CSRF, CORS, rate limits | api | M | B05c, B06c | blocked | review findings fixed | none |
| H08 | OpenAPI request validator (oapi-codegen nethttp-middleware), errors mapped to `{code, message, request_id}` (**post-v1 unless time**; domain enforces limits meanwhile) | api | S | B09, B02f | blocked | invalid body returns 400 in our error shape | none |
| H05 | Design pass against design spec §7 | web | S | F11 | blocked | checklist ticked | none |
| H06 | README: setup, architecture diagram, screenshots, decisions, limits | infra | S | H01 | blocked | README complete | none |
| H07 | Short demo video | infra | S | H02 | blocked | video recorded | none |
| S01a | `infra/` Terraform modules | infra | M | B10d | blocked | `terraform validate` passes | none |
| S01b | Staging and production environments from the same modules; separate DBs and secrets | infra | M | S01a | blocked | plans for both envs | none |
| S02 | Container registry; `api.yml` builds once per `main` commit (tag = git SHA) and pushes | infra | S | B10a | blocked | image pushed on main | none |
| S03 | Staging: auto-deploy on `main`; api and worker; managed Postgres; overnight shutdown | infra | M | S01b, S02 | blocked | `main` deploys to staging | none |
| S04 | Migrations as a pre-deploy step; expand-then-contract only | infra | S | S03 | blocked | deploy runs goose first | none |
| S05 | Smoke tests and Playwright against staging after each deploy | infra | M | S03, H02 | blocked | post-deploy job green | none |
| S06 | Production: approval gate; same image digest; skip if unchanged | infra | M | S05 | blocked | prod deploys the staging digest | none |
| S07 | Web `out/` to S3 + CloudFront; PR preview deploys | infra | M | S01a, B10b | blocked | staging and prod buckets serve the site | none |
| S08 | Desktop: signed installer on tags; Tauri updater with `beta` and `stable` | desktop | M | D09, S02 | blocked | tagged release publishes installer | none |
| S09 | Observability: logs, error tracking, uptime check, one-click rollback; document in README | infra | M | S03 | blocked | rollback tried once | none |
| S10 | OpenTelemetry tracing and metrics: `otelhttp` as outermost middleware (**post-v1**) | infra | M | B02f, S09 | blocked | traces and metrics visible in staging | none |

## Later (no IDs yet)

From the roadmap, Phases 3 to 6. Give them IDs and rows when they are scheduled.

- Phase 3: rest modes; resume spreads backlog; expiry prompts; rescue my day; "just 5 minutes"; dependent quests.
- Phase 4: AI labelling; chat with structured proposals; sub-quest generation; replan from a message; weekly review; capped bonus XP; read-only scoped tools and prompt-injection tests.
- Phase 5: credits ledger; rewards and mini games; paid credits only after legal advice; theme manager.
- Phase 6: offline SQLite desktop mode; device sync; graph view.
