# QuestForge: Roadmap

Companion to `questforge-structure.md` (data model, API, rules, tests) and `questforge-design-spec.md` (the look). This file is the order of work.

**Target:** a usable version 1 in one week (Monday 21 – Sunday 27 December 2026), 8 hours a day, built with coding agents. Then a staging and production deployment the following week, so the portfolio is live well before the end of January 2027.

**Approach:** day 1 sets up the whole monorepo, Go backend skeleton and CI. The frontend is built alongside from day 2, one feature at a time, against the real API, in the B4 cyberpunk design.

---

## How to use this with an agent

```
Read questforge-structure.md, questforge-roadmap.md and questforge-design-spec.md.
Implement task <ID> only.
First list the files you will change and the tests you will write. Wait for my approval.
Then implement, run all tests, and report what changed, what passed and any gaps.
```

Mark tasks `[x]` as they pass. A task is done only when its tests pass and CI is green.

---

## Phase 1: Version 1 (the week)

### Day 1 (Mon 21 Dec): Foundation

Goal: `docker compose up` starts Postgres, API and worker; CI is green; auth works end to end.

- [ ] **B01** Monorepo as in structure §3: `apps/web`, `apps/desktop`, `apps/api`, `contracts/`, root `package.json` with Bun workspaces, `lefthook.yml`, `docs/decisions/`.
- [ ] **B02** Go module in `apps/api` laid out per ADR 0008 (hexagonal, feature-first): `cmd/{api,worker,migrate}`, `internal/<feature>`, `internal/api`, `internal/shared`, `internal/platform`. Config from env, structured logging, graceful shutdown, clock in `shared/kernel`. Split: B02a-e, B02i (re-layout), B02f base middleware, B02g CORS, B02h compression (post-v1 unless time).
- [ ] **B03** Docker Compose: `postgres`, `api`, `worker`. Health and readiness endpoints. Multi-stage Dockerfile (distroless; api, worker and migrate binaries).
- [ ] **B04** `goose` + `sqlc`. Migrations for **all version 1 tables** (structure §4.1–4.7): `quests` with `steps jsonb`, `quest_runs`, `quest_events`, reminders, XP. Constraints and indexes from §5, plus `char_length` checks matching the API limits, an `outbox` table (B04e) and login-failure state (B06d). Later tables (§4.8) not yet.
- [ ] **B05** Platform code: transaction helper (`platform/database`), idempotency-key middleware, error shape `{code, message, request_id}` (`platform/httpserver/errors`), RequireAuth middleware (`user_id` from session, cookie or bearer), event bus + outbox (B05d), cursor pagination (B05e).
- [ ] **B06** Auth: register (pending approval), login, logout, `GET /me`, settings, session list and revoke, max 3 sessions, Argon2id (m=64MiB, t=3, p=4, semaphore), login IP limit and per-account backoff (B06d), CSRF via `http.CrossOriginProtection` (no token). CAPTCHA and email alert are post-v1 (B06e).
- [ ] **B07** Admin approve user. Seed an admin from env.
- [ ] **B08** Testcontainers; integration tests for auth and session eviction.
- [ ] **B09** `contracts/openapi.yaml` for auth endpoints (contract first, before B06a; `maxLength`, pagination and error shape included); `oapi-codegen` into `internal/api`, `openapi-typescript` for web.
- [ ] **B10** GitHub Actions: `api.yml` (golangci-lint, test, build image), `web.yml` (Biome, `tsc`, Vitest, build), `desktop.yml` (stub), `gate.yml` (always-run required check). Path filters per structure §3. Gitleaks.

**Done when:** clean clone → `docker compose up` → register, approve, log in, see `/me`. CI green.

### Day 2 (Tue 22 Dec): Quests and runs

Backend
- [ ] **B11** `SaveQuest`: quest with validated `steps` JSON, plus its run if due now (one transaction). One-time, recurring, continuous, sub-quests (`parent_id`).
- [ ] **B12** Recurrence: pure `IsDue(quest, date)` and `PeriodFor(quest, date)` for daily, weekly by weekday, monthly by day, interval, specific dates, quota, `repeat_until`, `max_completions`. Table-driven unit tests.
- [ ] **B13** `EnsureDueRuns(user, date)`: idempotent upsert on `(quest_id, period_start)`, snapshots steps, creates reminders. Worker calls it at each user's local day start (`SKIP LOCKED`); `GET /board` calls it too.
- [ ] **B14** Worker job: mark unfinished recurring runs `missed` when their period ends (with a `missed` event). One-time runs stay open.
- [ ] **B15** Edit quest (future runs follow), `PATCH /runs/{id}` for one-day overrides. Pause, resume, complete, archive.
- [ ] **B16** Tests: missed day not duplicated, edit doesn't change past snapshots, quota and continuous runs, idempotent run creation, cross-user access denied.

Frontend
- [ ] **F01** `apps/web` per structure §3.1 (no `src/`): Next.js 16 static export, Bun, Biome, strict TS, Tailwind v4, `typedRoutes`, Vitest + MSW, Playwright config.
- [ ] **F02** Design foundation from the design spec: `styles/tokens.css`, Tailwind theme mapping, fonts via `next/font`, cut-corner utilities, `copy/en.ts`, base `components/ui` (button, cut-panel, chip, seg-meter, progress-bar).
- [ ] **F03** `lib/api/client.ts` (cookie for web, bearer for desktop), TanStack Query provider, `AuthGate`, routes helper.
- [ ] **F04** Login, signup, pending-approval and settings screens (time zone, daily limit).

### Day 3 (Wed 23 Dec): Mission board and quest events

Backend
- [ ] **B17** `GET /board`: lanes Timed, Quick wins, Main, Side; next up; capacity (done, queued, free). Deadlines within 24 h move up. Paused quests excluded.
- [ ] **B18** `RecordRunEvent`: started, paused, resumed, progressed, step_done, step_undone, attempted, snoozed, extended, completed, reopened, note. Append-only, idempotent; updates the run's cached fields in the same transaction.
- [ ] **B19** Active minutes from event intervals; status transitions (in_progress, paused, partial, done).
- [ ] **B20** Move (later today, tomorrow, next week, date) changes `board_date` only; skip. Reminders follow.
- [ ] **B21** Main quest: when all sub-quests are done, return a "complete, archive or add more?" flag.

Frontend
- [ ] **F05** Mission board (design spec §5.1): header stats, Next up banner, capacity bar, four lanes, quest cards with neural/physical meters and progress.
- [ ] **F06** Run panel (design spec §5.3): steps checklist, timer, Execute / Pause / Mark done, log progress, notes, event log.
- [ ] **F07** Defer (move) and skip actions; "attempted" for things like an unanswered call.

### Day 4 (Thu 24 Dec): Planning rules and create quest

Backend
- [ ] **B22** Blocked times CRUD, including crossing midnight.
- [ ] **B23** `POST /planner/check`: blocked-time overlap, focus vs focus overlap, day over limit, unreachable deadline, buffer meter.
- [ ] **B24** Board capacity warnings with movable candidates.
- [ ] **B25** Stale warnings: moved or snoozed 3+ times, open one-time run older than 7 days, `expires_at` passed.
- [ ] **B26** Overrun handling: when allocated time ends, return knock-on effects of +15 min.

Frontend
- [ ] **F08** Create quest (design spec §5.2): type, repeat, time, reminder, steps editor; advanced settings collapsed (loads, estimate slider + buffer meter, flexibility, attention, due/expiry, min and normal targets).
- [ ] **F09** Planner check panel (live, debounced call to `/planner/check`); warnings inline on create and on the board with an "intended" confirmation.
- [ ] **F10** Blocked time settings.

### Day 5 (Fri 25 Dec): Reminders, XP and progress

Backend
- [ ] **B27** Reminders created and updated in the same transactions as run changes. Quiet hours respected.
- [ ] **B28** `GET /reminders/upcoming`, ack, snooze.
- [ ] **B29** XP: full, partial, capped extra, main quest bonus. One entry per source. Levels from XP.
- [ ] **B30** Streaks; rest days don't break them (rest periods read-only for now).
- [ ] **B31** Analytics: cleared per day/week, XP over time, heatmap, on-time vs late vs skipped vs missed, planned vs actual, time by tag.

Frontend
- [ ] **F11** Progress screen (design spec §5.4): stat tiles, heatmap, XP chart, planned vs actual table, reality check line.
- [ ] **F12** Calendar view for timed quests and optional reminders (secondary screen, simple week grid).

### Day 6 (Sat 26 Dec): Desktop app (Tauri)

- [ ] **D01** Tauri shell loading the static web build with `NEXT_PUBLIC_TARGET=desktop`; bearer login with the token in the OS keychain.
- [ ] **D02** Tray app; windows closed when unused.
- [ ] **D03** Reminder agent: sync on start, every ~15 min, after wake and network return; sleep until next reminder; local cache.
- [ ] **D04** Windows toast with Execute, Defer, Skip.
- [ ] **D05** Mascot pop-up (design spec §5.5) without stealing focus; tone setting; mute and quiet hours.
- [ ] **D06** Full-screen and game detection: hold pop-ups, optional soft ping.
- [ ] **D07** Configurable global hotkey (default `Ctrl+Shift+Q`) → quick-add box. Warn on conflict.
- [ ] **D08** Morning plan and evening wrap-up prompts.
- [ ] **D09** Measure idle CPU and memory; record in README.

### Day 7 (Sun 27 Dec): Hardening and polish

- [ ] **H01** Run every test in structure §13. Fix failures.
- [ ] **H02** Playwright: log in, create quest, execute it, tick steps, complete it, see XP.
- [ ] **H03** Time zone and midnight checks with real data.
- [ ] **H04** Security pass: every query scoped by session user; CSRF; CORS origins; rate limits.
- [ ] **H08** OpenAPI request validator middleware (post-v1 unless time; until then the domain enforces `maxLength`).
- [ ] **H05** Design pass against the design spec §7 checklist (contrast, focus rings, 44 px targets, reduced motion).
- [ ] **H06** README: setup, architecture diagram, screenshots, decisions (ADRs), known limits.
- [ ] **H07** Short demo video.

**Cut order if behind:** D06 → D08 → F12 → B26 → D05 (keep a plain notification). Backend extras, cut first and done after v1: H08 (validator), B02h (compression), B06e (CAPTCHA and email alert), S10 (OpenTelemetry). Never cut: B12–B16 tests, cross-user access tests, idempotency.

**Realistic expectation:** generating most of the code fast is plausible. Recurrence, time zones and reminders take the real time to get right. If days 6–7 slip, ship the web version and finish desktop in Phase 2.

---

## Phase 2: Ship it (week of 28 Dec)

Production-grade delivery, per structure §9.

- [ ] **S01** `infra/` with Terraform modules; two environments (staging, production) from the same modules with different variables. Separate databases and secrets; separate cloud accounts if possible.
- [ ] **S02** Container registry; `api.yml` builds the image once per `main` commit (tag = git SHA) and pushes it.
- [ ] **S03** Staging: auto-deploy on `main`; api + worker as two processes on one small host; managed Postgres (smallest tier); scheduled shutdown overnight.
- [ ] **S04** Migrations as a pre-deploy step; expand-then-contract only.
- [ ] **S05** Smoke tests and Playwright against staging after each deploy.
- [ ] **S06** Production: manual approval gate (GitHub environments); deploys the **same image digest**; api and worker as separate services; skip when the digest is unchanged.
- [ ] **S07** Web: `out/` to S3 + CloudFront (staging and production buckets), preview deploys for PRs.
- [ ] **S08** Desktop: signed installer on tagged releases, Tauri updater with `beta` (staging) and `stable` (production) channels.
- [ ] **S09** Observability: structured logs shipped, error tracking, uptime check, one-click rollback to the previous image tag. Document it in the README.
- [ ] **S10** OpenTelemetry tracing and metrics (`otelhttp`, outermost middleware).

## Phase 3: Planning extras

- [ ] Rest modes: vacation, light day, full rest.
- [ ] Resume spreads the backlog instead of stacking it.
- [ ] Expiry prompts: archive, keep or reschedule.
- [ ] Rescue my day (proposal, then apply).
- [ ] Just 5 minutes prompt after repeated snoozes.
- [ ] Dependent quests (follow-up after N days, check 30 min after deploy).

## Phase 4: AI

- [ ] AI labelling: type, loads, estimate, expiry guess; user confirms.
- [ ] Chat that returns structured proposals (`ai_suggestions`); user approves; Go applies.
- [ ] Sub-quest generation for main quests from progress.
- [ ] Replan the day from a message ("doctor visit at 6").
- [ ] Weekly review from event notes.
- [ ] Small capped bonus XP.
- [ ] Read-only tools scoped to the session user; prompt-injection tests.

## Phase 5: Rewards and themes

- [ ] Credits ledger: grant, spend, refund; idempotent; rollback on failure.
- [ ] Rewards and mini games.
- [ ] Paid credits only after legal advice (India's 2025 online gaming law); no cash-out, no transfer.
- [ ] Theme manager: a second token set and copy file (e.g. minimal); component slots only where markup differs.

## Phase 6: Reach

- [ ] Offline SQLite mode for desktop.
- [ ] Sync between devices with conflict handling.
- [ ] Graph view of linked quests.

---

## Definition of done for version 1

- [ ] Clean clone runs with one command
- [ ] Mission board, run panel, create quest, planner warnings, reminders, XP and progress work
- [ ] Screens match the design spec
- [ ] Desktop tray app delivers reminders without interrupting full-screen apps
- [ ] All structure §13 tests pass; CI blocks a broken change
- [ ] README explains decisions and limits

## Definition of done for Phase 2

- [ ] `main` auto-deploys to staging; production deploys the same image after approval
- [ ] Rollback is one action and has been tried once
- [ ] Staging and production share no database or secrets
