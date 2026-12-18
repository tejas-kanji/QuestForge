# QuestForge: Project Structure and Spec

A personal planner that works like an RPG quest log. You open today's mission board, see your quests, pick one and clear it. The app plans a realistic day, reminds you without nagging and learns how you actually work.

This file is the source of truth for **what** to build. The order of work is in `questforge-roadmap.md`. The look is in `questforge-design-spec.md`.

---

## 0. Rules for coding agents

1. Read this file before any task. Do one roadmap task ID at a time.
2. All writes go through the Go API inside one database transaction. The frontend never talks to the database.
3. Every write that can be retried takes an idempotency key.
4. Store instants as `timestamptz` (UTC). Store user-facing times as local time plus the user's IANA time zone.
5. `quest_events` and `xp_entries` are append-only. Corrections are new rows.
6. Tests come with every change: unit tests for rules, integration tests against real Postgres.
7. Never log passwords, session tokens or full personal data.
8. Ask before adding dependencies, changing `contracts/openapi.yaml` or the schema, or weakening a test.
9. Apps never import each other's code. They talk only through `contracts/openapi.yaml`.
10. No raw colours, fonts or user-facing strings in components. Use design tokens and `copy/` keys (see design spec).
11. AI (later) only proposes changes. The user approves, then Go applies them.
12. Backend features never import each other's internals; they talk through ports and events (ADR 0008).
13. No packages named `utils` or `common`.
14. Never return DB rows directly; map them to API DTOs in the http adapter.
15. Contract first: change `contracts/openapi.yaml`, then generate, then implement.
16. `cmd/*/main.go` is wiring only. No globals, no DI framework.

---

## 1. Summary of what we decided

**What it is**
- A **game-style mission board**, not a calendar clone. Home screen = today.
- Quests are grouped into four lanes: **Timed** (pinned), **Quick wins**, **Main quests**, **Side quests**.
- Untimed quests stay on the board until you confirm they're done.
- The **planner** suggests a realistic day; **you** pick what to do.
- **Quest events** record what actually happened (time spent, progress, steps, notes).
- **Reminders and calendar slots are separate.** A quest can have a reminder without appearing on the calendar.
- One visual theme for now: **cyberpunk (B4)**. Built on tokens and copy keys so more themes can be added later without touching components.

**Three core tables**
| Table | What it is | Example |
|---|---|---|
| `quests` | The plan. What, how often, how long, which steps. | "Daily DSA, 5 problems, every day" |
| `quest_runs` | One due instance of a quest. Created only when it is due. | "Daily DSA for Tue 22 Dec" |
| `quest_events` | Append-only history of what happened to a run. | started 10:00, step_done, paused, completed |

**Quest kinds**
- **One-time:** one run, created when the quest becomes due. Stays open until done, skipped or dropped.
- **Recurring:** each period gets its own run. Missing Monday doesn't affect Tuesday.
- **Continuous:** one goal over a date range with a run per day; the remaining amount carries forward.
- **Main quest:** a parent with sub-quests (`parent_id`). Sub-quests added manually now, by AI later.

**Steps**
- Steps are a JSONB array on the quest: `[{ "id": "s1", "title": "Reproduce bug", "checkable": true }]`.
- A run copies them into `steps_snapshot` when it is created, so editing the quest later doesn't rewrite history.
- Ticked steps are stored on the run as `steps_done text[]` and logged as `step_done` / `step_undone` events.
- A quest with no checkable steps is simply completed.

**Planning rules**
- Fixed blocked time (work, sleep) is unavailable.
- A daily quest-time limit outside blocked time.
- Warnings for overlapping focus quests, days over the limit and unreachable deadlines. Overlap can be intended: ask, don't block.
- `focus` quests can't overlap each other; `background` quests can.
- Buffer meter compares estimated minutes with the allocated slot.
- Actual vs allocated time comes from quest events.
- Missed or overrun runs can be extended, paused, moved (later today, tomorrow, next week, date) or skipped.
- Rules decide; AI (later) only advises.

**Progress**
- XP is lifetime progress, never spent. Levels from XP.
- Credits are a separate spendable currency, later, in an append-only ledger.
- Partial progress counts: minimum target keeps the streak, normal target gives full XP, extra is recorded with capped XP.
- Rest days don't break streaks or cost XP.

**Desktop (Tauri)**
- Same frontend as web, built as a static export.
- Lightweight tray agent: Windows notifications, a mascot pop-up, configurable quick-add hotkey, morning plan and evening wrap-up.
- Must not interrupt games or full-screen apps.

**Deferred**
- AI (labelling, chat, replanning, weekly review, bonus XP).
- Rest modes and expiry prompts (fields exist from day 1).
- Credits, rewards, mini games, paid credits.
- Theme manager (more themes), offline SQLite mode, microservices.

---

## 2. Stack

| Part | Choice | Notes |
|---|---|---|
| Frontend | Next.js 16.x (static export), TypeScript (strict), Tailwind v4 | No `src/` folder. No Server Actions, proxy or `cookies()` (not available in static export). |
| Client state | TanStack Query (server data), Zustand (+Immer only when nested), `nuqs` (URL state) | Never copy API data into Zustand. |
| Forms | react-hook-form + zod | |
| API client | `openapi-typescript` + `openapi-fetch` | Types generated from `contracts/openapi.yaml`. No Zod for API types; Zod is for forms only. |
| JS tooling | Bun (package manager, scripts, workspaces), Biome (lint + format), `tsc --noEmit` | Bun is dev/build only; static export has no Node runtime in production. |
| Desktop | Tauri 2 | Tray, notifications, global hotkey, mascot window, OS keychain for the token |
| Backend | Go, `chi`, `pgx`, `sqlc`, `oapi-codegen` | API process. Hexagonal, feature-first, spec-first (ADR 0008). Middleware: `go-chi/cors`, `go-chi/httprate`, `http.CrossOriginProtection`, `otelhttp` |
| Worker | Go, same module, second binary | Due-run creation, missed marking, reminder scheduling, cleanup |
| Database | PostgreSQL | Migrations with `goose` |
| Local run | Docker Compose | `postgres`, `api`, `worker` (web runs with `bun dev`) |
| Tests | Vitest + Testing Library + MSW, Playwright, `go test` + Testcontainers | |
| CI/CD | GitHub Actions, path-filtered per app | Build once, promote the same image staging → production |

---

## 3. Repository layout (monorepo)

```
questforge/
├─ apps/
│  ├─ web/                    # Next.js static export (see §3.1)
│  ├─ desktop/                # Tauri: src-tauri/, builds from ../web/out
│  └─ api/                    # Go module (see §3.2)
├─ contracts/
│  └─ openapi.yaml            # single source of truth for the API
├─ infra/                     # later: Terraform for staging + production
├─ docs/decisions/            # architecture decision records (MADR)
├─ docker-compose.yml
├─ package.json               # bun workspaces: apps/web, apps/desktop
├─ lefthook.yml               # pre-commit: biome check --staged, gofmt
└─ .github/workflows/
   ├─ web.yml                 # paths: apps/web/**, contracts/**
   ├─ api.yml                 # paths: apps/api/**, contracts/**
   ├─ desktop.yml             # paths: apps/desktop/**, apps/web/**
   └─ gate.yml                # always runs; required check for PRs
```

**Split-ready rules:** each app has its own Dockerfile or build, lockfile or `go.mod`, config, README, CI workflow and version tag (`api/v1.2.0`, `desktop/v0.3.0`). No cross-app imports. If teams split later: `questforge-api` (owns `openapi.yaml`) and `questforge-web` (web + desktop shell, pins a spec version).

### 3.1 Web app (`apps/web`, no `src/`)

```
apps/web/
├─ app/                          # routes only
│  ├─ layout.tsx                 # <html>, fonts (next/font), theme tokens, <Providers>
│  ├─ providers.tsx              # "use client": QueryClient, toasts
│  ├─ global-error.tsx
│  ├─ not-found.tsx
│  ├─ (auth)/
│  │  ├─ layout.tsx              # centered panel, no rail
│  │  ├─ login/page.tsx
│  │  ├─ signup/page.tsx
│  │  └─ pending/page.tsx        # waiting for admin approval
│  └─ (app)/
│     ├─ layout.tsx              # <AuthGate> + side rail + top bar
│     ├─ loading.tsx
│     ├─ error.tsx
│     ├─ board/                  # home: mission board
│     │  ├─ page.tsx
│     │  ├─ _components/         # lane.tsx, capacity-bar.tsx, next-up-banner.tsx
│     │  ├─ _lib/                # lane-sort.ts + lane-sort.test.ts
│     │  └─ use-board-store.ts
│     ├─ quests/
│     │  ├─ page.tsx             # all quests
│     │  ├─ new/page.tsx         # create quest
│     │  └─ view/page.tsx        # ?id=… (no [id] folders in static export)
│     ├─ progress/page.tsx
│     ├─ calendar/page.tsx       # secondary view
│     └─ settings/page.tsx
├─ features/                     # domain code used by 2+ routes
│  ├─ quests/   (queries.ts, keys.ts, schemas.ts, components/)
│  ├─ runs/     (queries.ts, use-run-timer.ts, components/run-panel.tsx)
│  ├─ planner/  (queries.ts → POST /planner/check, components/buffer-meter.tsx)
│  ├─ progress/
│  └─ auth/     (auth-gate.tsx, use-session.ts)
├─ components/ui/                # domain-free: button, cut-panel, seg-meter, chip, dialog
├─ lib/
│  ├─ api/client.ts              # cookie (web) or bearer token (desktop)
│  ├─ api/schema.d.ts            # generated
│  ├─ env.ts                     # zod-validated NEXT_PUBLIC_* vars
│  ├─ routes.ts                  # routes.board(), routes.quest(id)
│  └─ time.ts                    # local date helpers
├─ stores/ui-store.ts            # app-wide UI state (persisted)
├─ copy/en.ts                    # all user-facing strings by key
├─ styles/  (globals.css, tokens/primitives.css, themes/neon.css, tailwind.css, components.css)
├─ test/    (setup.ts, render.tsx, msw/handlers.ts)
├─ e2e/                          # Playwright specs
├─ public/
├─ next.config.ts                # output: 'export', typedRoutes
├─ biome.json
├─ vitest.config.ts
├─ playwright.config.ts
├─ tsconfig.json                 # strict, noUncheckedIndexedAccess, "@/*": ["./*"]
└─ package.json
```

**Placement rule:** code starts in the route's `_components/` or `_lib/`. It moves to `features/<domain>/` when a second route needs it, and to `components/ui/` or `lib/` when it has no domain knowledge.

**State rule:**
| Kind | Tool |
|---|---|
| Server data (quests, runs, board, progress) | TanStack Query |
| URL state (board date, filters, tabs) | `nuqs` search params |
| Forms | react-hook-form + zod |
| Page UI state shared across components | `use-<page>-store.ts` (Zustand) |
| App-wide UI (rail collapsed) | `stores/ui-store.ts` with `persist` |

**Other conventions:** kebab-case file names; no barrel `index.ts` files; `page.tsx` stays thin; business rules live in Go (the frontend calls `POST /v1/planner/check`, it never re-implements planner rules); `NEXT_PUBLIC_TARGET=web|desktop` switches the auth transport and API URL at build time.

### 3.2 API (`apps/api`)

Hexagonal (ports and adapters), feature-first, spec-first. Decision and middleware details: `docs/decisions/0008-backend-architecture.md`.

```
apps/api/
├─ cmd/
│  ├─ api/main.go                # HTTP server: wiring only (config, pool, adapters, router)
│  ├─ worker/main.go             # background jobs
│  └─ migrate/main.go            # runs goose migrations (pre-deploy step)
├─ internal/
│  ├─ auth/ quest/ run/ planner/ reminder/ progression/ analytics/   # one folder per feature, each with:
│  │   ├─ domain/                # entities, rules, errors (no HTTP or SQL imports)
│  │   ├─ app/                   # one use case per file: load → rule → save → emit event
│  │   ├─ ports/                 # interfaces the app needs: repos, hasher, mailer, events
│  │   └─ adapters/
│  │       ├─ http/              # implements the oapi-codegen StrictServerInterface; maps domain errors to status
│  │       ├─ postgres/          # implements the repos with sqlc
│  │       └─ …                  # others as needed (argon2, email)
│  ├─ api/                       # oapi-codegen output (types, chi-server, strict-server). Never hand-edited
│  ├─ shared/
│  │   ├─ kernel/                # ids, clock, pagination
│  │   └─ events/                # in-process event bus + Postgres outbox
│  └─ platform/
│      ├─ config/ logging/ security/ featureflags/ observability/
│      ├─ database/              # pgx pool, tx helper (simple protocol optional for a transaction pooler)
│      └─ httpserver/{server,router,errors,middleware/}
├─ db/
│  ├─ migrations/                # goose
│  ├─ queries/                   # sqlc .sql files, one per feature
│  └─ sqlc/                      # sqlc generated Go (never edited)
├─ test/{integration,e2e}
├─ sqlc.yaml
├─ Dockerfile                    # multi-stage → distroless; contains api, worker and migrate binaries
└─ go.mod
```

Rules: features never import each other's internals (use ports and events); no `utils` or `common` packages; domain code imports no HTTP or SQL; DB rows are mapped to API DTOs before they leave the http adapter. A `shared/kernel` clock interface makes time testable.

---

## 4. Data model (pseudo-schema)

Types are indicative. `id` = `uuid default gen_random_uuid()`.

### 4.1 Identity

```
users
  id, username (unique, lowercase, check ^[a-z0-9_]{3,30}$),
  password_hash (Argon2id), role (user|admin),
  is_authorized bool default false,          -- admin approval
  created_at, updated_at

profiles
  user_id PK/FK, display_name, email (nullable), email_verified bool default false,
  timezone (IANA, e.g. Asia/Kolkata), deleted_at

sessions
  id, user_id, token_hash (unique), device_label, client (web|desktop),
  created_at, last_seen_at, expires_at, revoked_at, revoked_reason, updated_at
  -- max 3 active per user: oldest revoked on 4th login (Go transaction)

user_settings
  user_id PK,
  daily_quest_minutes int default 240,
  quick_win_max_minutes int default 15,
  buffer_low_pct int default 25, buffer_high_pct int default 90,
  quiet_hours_start time, quiet_hours_end time,
  morning_prompt_at time, evening_prompt_at time,
  mascot_tone (gentle|funny|savage), mascot_enabled bool default true,
  hotkey text default 'Ctrl+Shift+Q',
  show_reminders_on_calendar bool default false
```

### 4.2 Time availability

```
blocked_times
  id, user_id, label, kind (work|sleep|commute|other),
  weekdays smallint[] (1=Mon..7=Sun),
  start_local time, end_local time,          -- may cross midnight
  active_from date, active_until date (nullable)

rest_periods                                  -- later feature, table ready
  id, user_id, mode (vacation|light|full_rest),
  starts_on date, ends_on date, note, created_at
```

### 4.3 `quests` (the plan)

```
quests
  id, user_id, parent_id (nullable, sub-quests),
  title, description, tags text[], links jsonb,
  kind (one_time|recurring|continuous),
  role (main|side) default side,
  priority smallint (1 highest .. 5),
  status (active|paused|completed|archived),

  steps jsonb default '[]',                  -- [{id, title, checkable}]

  -- scheduling (all optional and independent)
  start_date date,                           -- when it first becomes due
  starts_at_local time,                      -- timed slot
  allocated_minutes int,                     -- slot length
  estimated_minutes int,                     -- expected work
  remind_at_local time,                      -- reminder, independent of slot
  due_at timestamptz, expires_at timestamptz,
  show_on_calendar bool default false,

  -- planning attributes (advanced settings)
  flexibility (fixed|movable) default movable,
  attention (focus|background) default focus,
  mental_load smallint 1..5, physical_load smallint 1..5,
  quest_type text, requires_outdoors bool,
  min_target numeric, normal_target numeric, target_unit text,

  -- recurrence
  repeat (none|daily|weekly|monthly|interval|specific_dates|quota|after_completion),
  interval_n int, interval_unit (day|week|month|year),
  by_weekday smallint[], by_monthday smallint[], specific_dates date[],
  quota_count int, quota_period (week|month),
  repeat_until date, max_completions int check (max_completions <= 10000),

  -- continuous
  range_start date, range_end date,

  -- XP
  xp_reward int, xp_reward_reason text,

  -- dependencies (later)
  depends_on_quest_id uuid nullable, depends_delay interval nullable,

  paused_at, completed_at, archived_at, created_at, updated_at, version int
```

Go validates `steps`: unique short IDs, at most 50 steps, non-empty titles. Step IDs never change once created; removing a step doesn't renumber the others.

### 4.4 `quest_runs` (one due instance)

```
quest_runs
  id, quest_id, user_id,
  period_start date,                -- which period this run covers; never changes
  period_end date,                  -- = period_start for daily/one-time; end of week for quota
  board_date date,                  -- which day's board shows it; changes on "move"
  status (open|in_progress|paused|partial|done|skipped|missed|cancelled),
  planned_start timestamptz nullable,
  allocated_minutes int,            -- copied from quest, editable per run
  steps_snapshot jsonb,             -- copy of quest.steps at creation
  steps_done text[] default '{}',   -- step IDs ticked
  amount_done numeric default 0,    -- e.g. 2 of 5 problems
  active_minutes int default 0,     -- derived from events, cached here
  attempt_count int default 0,
  snoozed_until timestamptz,
  completed_at timestamptz,
  created_at, updated_at, version int
  unique (quest_id, period_start)
```

**When runs are created (only when due, never weeks ahead):**
- **One-time:** on save if `start_date` is today or earlier (or empty); otherwise by the worker on `start_date`.
- **Daily / weekly / monthly / interval / specific dates:** by the worker when the user's local day starts, if the rule matches that day.
- **Quota (3/week):** one run per period, `period_end` = end of the period.
- **After completion:** the next run is created when the current one completes, `period_start` = completed date + interval.
- **Continuous:** one run per day in `range_start..range_end`.
- `GET /board` also ensures today's runs exist (same idempotent upsert), so a sleeping worker never leaves the board empty.

**Closing runs:** when a period ends, the worker marks unfinished recurring runs `missed` (and writes a `missed` event). One-time runs never become missed; they stay open and trigger stale warnings.

### 4.5 `quest_events` (append-only history)

```
quest_events
  id, user_id, run_id, quest_id,
  type (started|paused|resumed|progressed|step_done|step_undone|attempted|
        snoozed|moved|extended|skipped|missed|completed|reopened|note),
  occurred_at timestamptz,
  payload jsonb,        -- per type: {minutes}, {amount}, {step_id},
                        --   {from_date,to_date}, {until}, {note}
  source (web|desktop|worker|ai),
  idempotency_key text,
  unique (user_id, idempotency_key)
```

Each event write updates the run's cached fields (status, `steps_done`, `amount_done`, `active_minutes`) in the same transaction. Actual minutes = sum of intervals between `started/resumed` and `paused/completed`, or manual minutes when given.

### 4.6 Reminders

```
reminders
  id, user_id, run_id, remind_at timestamptz,
  status (scheduled|delivered|acknowledged|snoozed|cancelled),
  delivered_at, acknowledged_at, channel (desktop|web),
  unique (run_id, remind_at)
```

Created when the run is created. Moving, skipping or completing a run cancels or reschedules its reminders in the same transaction.

### 4.7 Progress

```
xp_entries                                    -- append-only
  id, user_id, amount int,
  source_type (run|quest_bonus|streak|adjustment|ai_bonus),
  source_id uuid, reason text, created_at,
  unique (source_type, source_id, reason)

streaks (view or table)
  user_id, quest_id nullable, current_len, best_len, last_counted_date
```

### 4.8 Later

```
credit_entries   id, user_id, amount (+/-), kind (grant|spend|refund|purchase),
                 ref_type, ref_id, idempotency_key unique, created_at
ai_suggestions   id, user_id, payload jsonb, status (proposed|accepted|rejected|applied), created_at
ai_messages      id, user_id, quest_id nullable, role, content, created_at
```

### 4.9 Three worked examples

**One-time, with steps: "Fix login bug"**
```
quest: kind=one_time, steps=[{s1 Reproduce},{s2 Patch},{s3 Test}], estimated 90
run:   period_start=2026-12-21, board_date=2026-12-21, steps_done={}
events: started 10:00 → step_done s1 → paused 10:40 (40 min)
        → moved {from 21 Dec, to 22 Dec}  (board_date=22, period_start stays 21)
        → resumed → step_done s2 → step_done s3 → completed (total 85 min)
```

**Recurring with partial target: "Daily DSA, 5 problems, minimum 2"**
```
run 22 Dec: progressed {amount 2} → status partial (streak kept, partial XP)
run 23 Dec: nothing done → worker marks missed at local midnight
run 24 Dec: independent; created fresh, no carry-over from 23 Dec
```

**Snoozed call: "Call family" (no checkable steps)**
```
run: attempted {note "no answer"} → snoozed {until 19:30} → completed
```

---

## 5. What lives in SQL vs Go

| SQL (constraints and storage) | Go (logic) |
|---|---|
| Unique usernames, session hashes, idempotency keys | Password hashing, session creation and rotation |
| Check constraints (loads 1–5, enums, limits) | Recurrence matching: "is this quest due on this date?" |
| `unique (quest_id, period_start)` | Due-run creation and missed marking |
| Foreign keys | Steps validation, snapshot on run creation |
| Indexes for board and reminder queries | Planner: board, capacity, warnings, buffer meter |
| Analytics views | XP rules, streaks, partial progress |
| Row locks (`FOR UPDATE`, `SKIP LOCKED`) | Reminder scheduling, quiet hours, overrun handling |

**Key indexes**
- `quest_runs (user_id, board_date, status)`
- `quest_runs (user_id, status) where status in ('open','in_progress','paused','partial')`
- `quest_events (run_id, occurred_at)`
- `reminders (status, remind_at) where status = 'scheduled'`
- `quests (user_id, status, parent_id)`

---

## 6. API operations

Defined in `contracts/openapi.yaml`; Go handlers and TS types are generated from it. JSON over HTTPS. Writes accept `Idempotency-Key`. Errors: `{code, message, request_id}`.

**Auth transport**
- Web: session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`); cross-origin writes are checked by Go's `http.CrossOriginProtection` (no token), with the web and Tauri origins trusted.
- Desktop: `Authorization: Bearer <token>`; the token lives in the OS keychain.
- Both resolve to the same `sessions` row.

**Auth**
- `POST /v1/auth/register` (pending admin approval)
- `POST /v1/auth/login`, `POST /v1/auth/logout`
- `GET /v1/me`, `PATCH /v1/me/settings`
- `GET /v1/sessions`, `DELETE /v1/sessions/{id}`
- Admin: `GET /v1/admin/users`, `POST /v1/admin/users/{id}/approve`

**Quests**
- `POST /v1/quests` → `SaveQuest` (quest + run if due now + reminders, one transaction)
- `PUT /v1/quests/{id}` → edits the plan; future runs pick it up automatically
- `POST /v1/quests/{id}/pause`, `/resume`, `/complete`, `/archive`
- `GET /v1/quests?status=&parent=`, `GET /v1/quests/{id}`

**Board and runs**
- `GET /v1/board?date=` → lanes (timed, quick wins, main, side), next up, capacity, warnings
- `GET /v1/runs/{id}` → run + steps + events
- `POST /v1/runs/{id}/events` → `RecordRunEvent` (started, paused, resumed, progressed, step_done, step_undone, attempted, snoozed, extended, completed, reopened, note)
- `POST /v1/runs/{id}/move` → later today, tomorrow, next week, date
- `POST /v1/runs/{id}/skip`
- `PATCH /v1/runs/{id}` → per-run overrides (allocated minutes, planned start)

**Planning**
- `POST /v1/planner/check` → warnings and buffer meter for a draft quest
- `POST /v1/planner/suggest-slot`
- `GET/POST/DELETE /v1/blocked-times`

**Reminders (desktop agent)**
- `GET /v1/reminders/upcoming?until=`
- `POST /v1/reminders/{id}/ack`, `/snooze`

**Progress and analytics**
- `GET /v1/progress` → total XP, level, streaks
- `GET /v1/analytics/summary?from=&to=`
- `GET /v1/analytics/heatmap?year=`

**Health:** `GET /healthz`, `/readyz`

**Limits and pagination** (ADR 0008)
- OpenAPI `maxLength` on text fields: quest title 120, description 20000. The database mirrors them with `char_length` checks.
- List endpoints return summaries. Cursor pagination: default limit 50, maximum 100.
- Request body caps: 256KB global, 64KB on auth routes, up to 1MB with a per-route override; over the cap returns 413. Request bodies are never accepted gzipped.
- Expected sizes: requests well under 64KB; list pages about 5 to 60KB after gzip.

**Compatibility rule:** desktop users update late, so the API stays backward compatible: versioned under `/v1`, add fields rather than rename, expand-then-contract migrations.

---

## 7. Core rules

### 7.1 Mission board
1. Ensure today's due runs exist, then load runs with `board_date = date` plus open one-time runs from earlier days.
2. Exclude paused quests and quests in a full rest period.
3. Lanes:
   - **Timed:** has `planned_start` today, pinned, sorted by time.
   - **Quick wins:** estimate ≤ `quick_win_max_minutes`.
   - **Main quests:** priority 1–2 or role = main.
   - **Side quests:** everything else.
4. Deadlines within 24 h jump to the top of their lane.
5. **Next up:** the first open timed run within 60 min, else the top quick win, else the top main quest. Shows the next two after it.
6. Capacity: done minutes, queued minutes and free minutes vs `daily_quest_minutes`. Over the limit = warning, not a block.

### 7.2 Warnings (on save and on board load)
| Condition | Warning |
|---|---|
| Slot inside blocked time | Overlaps work or sleep |
| Two `focus` slots overlap | Ask if intended |
| Day over limit | Show excess and movable candidates |
| Deadline unreachable at current pace | Suggest extend or reduce scope |
| Snoozed or moved 3+ times | Suggest split, reschedule or drop |
| Open one-time run older than 7 days | Keep, park or drop |
| `expires_at` passed | Archive, keep or reschedule |

### 7.3 Buffer meter
`ratio = estimated_minutes / allocated_minutes`
- `< buffer_low_pct` → over-allocated, suggest shrinking the slot
- `buffer_low_pct – 70%` → comfortable
- `70% – buffer_high_pct` → snug
- `> buffer_high_pct` → little buffer

### 7.4 Recurrence
- A pure Go function `IsDue(quest, localDate) bool` plus `PeriodFor(quest, localDate)`. Fully unit tested.
- Runs are created only when due (§4.4). No 14-day pre-generation; editing a quest never needs to regenerate rows.
- Editing a recurring quest changes the plan for all future runs. Editing one day changes that run only (`PATCH /runs/{id}`).
- Never duplicate a missed daily run onto the next day.

### 7.5 Continuous quests
- One quest with a total target over `range_start..range_end`, one run per day.
- Remaining = target − sum of `amount_done` across runs. Shown, not duplicated.
- Warn if the remaining work no longer fits before `range_end`.

### 7.6 Time tracking and overruns
- Active minutes come from event intervals.
- When allocated time ends: one ping with Done, +15 min, Pause.
- Extending shows the knock-on effect on following timed runs. Movable ones shift; fixed ones warn.
- A timer running over 3× its allocation asks the user to confirm the time.

### 7.7 XP
- Run done at normal target → `xp_reward`.
- Minimum target → partial XP (50%), streak kept.
- Above target → extra recorded, XP capped at 150%.
- Main quest completed → completion bonus.
- One XP entry per source (unique key), so retries never double-award.
- Rest days don't break streaks.

### 7.8 Main quests
- When all sub-quests are done, ask: Complete, Archive or Add more. Never auto-complete.
- Paused: hidden from the board, progress and XP kept.

---

## 8. Desktop agent (Tauri)

| Item | Requirement |
|---|---|
| Process | Tray app; windows closed when unused |
| Auth | Bearer token in the OS keychain; never in localStorage |
| Sync | Fetch upcoming reminders on start, every ~15 min, after wake and after network returns |
| Scheduling | Sleep until next reminder; no tight polling |
| Offline | Cache upcoming reminders locally; fire them while the app runs |
| Notification | Windows toast with Execute, Defer, Skip |
| Mascot | Small pop-up, does not take keyboard focus; tone from settings |
| Games / full screen | Hold pop-ups; optional soft ping only |
| Quiet hours | No pop-ups; queue for later |
| Hotkey | Configurable, default `Ctrl+Shift+Q`; warn on conflict; opens quick-add |
| Prompts | Morning plan and evening wrap-up at user times |
| Sync conflicts | Completed on web → desktop drops the reminder on next sync |
| Updates | Tauri updater with `beta` and `stable` channels |
| Budget | Near-zero idle CPU; measure memory and record it |

---

## 9. Environments and delivery

| Environment | Purpose | Runs |
|---|---|---|
| **local** | development | Docker Compose (postgres, api, worker) + `bun dev` |
| **staging** | auto-deployed from `main`; smoke and e2e tests | small instance; api + worker as two processes on one host; own database and secrets |
| **production** | manual approval after staging passes | api and worker as separate services; managed Postgres; own cloud account or at least own DB and secrets |

**Pipeline**
```
PR       → lint, type check, unit + integration tests, build (path-filtered per app)
main     → build image ONCE (tag = git SHA) → push → deploy to staging → smoke + Playwright
approval → deploy the SAME image digest to production
```

**Artifacts**
| App | Artifact | Destination |
|---|---|---|
| api + worker | one Docker image, two commands | ECS Fargate (or Elastic Beanstalk / Fly.io) |
| web | static files from `out/` | S3 + CloudFront (or Cloudflare Pages); `s3 sync` uploads only changed files |
| desktop | signed installer | GitHub Releases + Tauri updater |

**Rules**
- Trunk-based: short branches, `main` always deployable, no `staging`/`prod` branches.
- Config only through env vars and a secrets manager. Same image everywhere.
- Migrations run before the new code and stay backward compatible, so rollback = redeploy the previous image.
- Skip a deploy when the image digest equals what's already running.
- `gate.yml` always runs and is the single required PR check, so path-skipped workflows never block merges.

---

## 10. Security

- Argon2id passwords (`golang.org/x/crypto/argon2`): m=64MiB, t=3, p=4, 16-byte salt, 32-byte key, PHC string; rehash on login when parameters are outdated; a semaphore of 4 to 8 limits concurrent hashes; benchmark to 100 to 300ms on production hardware. Random 256-bit session tokens, only the hash stored.
- Max 3 active sessions; logout revokes; idle and absolute expiry.
- CSRF protection on cookie-authenticated writes with Go's `http.CrossOriginProtection` (no token), trusted origins = web and Tauri; CORS limited to the same two origins.
- Every query scoped by `user_id` from the session, never from the request body.
- Admin approval required before a new user can log in.
- Rate limits on login and registration: about 20 attempts per IP per 10 minutes, plus per-account backoff of 30s, 60s, then doubling up to 15 minutes. No hard 24h lockouts. Checked before hashing. CAPTCHA and an email alert come later.
- Middleware order and body, header and timeout limits are in ADR 0008.
- Least-privilege database role for the app; migrations run with a separate role.
- Secrets never in the repo; Gitleaks and a dependency/image scan (Trivy) in CI.

---

## 11. Analytics (version 1)

- Quests cleared per day and week
- XP over time
- Streaks and a yearly consistency heatmap
- On-time vs late vs skipped vs missed
- Planned vs actual minutes (reality check)
- Time by tag and by quest type

All from `quest_runs`, `quest_events` and `xp_entries`.

---

## 12. Later features (designed, not built yet)

- **Rest modes:** vacation pauses chosen quests; light day hides high-load and outdoor quests and offers minimum targets; full rest pauses all but essential.
- **Resume:** re-run the planner and spread the backlog instead of stacking it on one day.
- **AI:** quest labelling (type, loads, estimates), chat that outputs structured proposals, replanning, weekly review from event notes, small capped bonus XP. Read-only tools scoped to the session user.
- **Rescue my day, Just 5 minutes, Reality check.**
- **Credits:** append-only ledger with idempotent grant, spend and refund. Non-transferable, no cash-out. Get legal advice in India before selling credits or tying them to games.
- **Theme manager:** extra token sets and copy files; component slots only where markup differs.
- **Offline SQLite mode** for desktop.
- **Dependencies:** follow-up quest after N days; deploy check 30 min later.

---

## 13. Test cases that must exist

- `IsDue` for every repeat type, including month ends, leap years and `repeat_until`.
- Due-run creation is idempotent (worker and board both call it; one run results).
- Recurring daily quest: missed day does not duplicate onto the next day.
- Editing a quest changes future runs but not past runs' `steps_snapshot`.
- Step IDs stay stable when a step is removed or reordered.
- Quota quest: one run per week, completes at the count.
- After-completion recurrence creates the next run from the completion date.
- Continuous quest carries the remaining amount forward.
- Move changes `board_date` only; `period_start` stays.
- Quest crossing midnight; blocked time crossing midnight; time zone change on the profile.
- Two focus quests overlapping → warning; focus + background → no warning.
- Day over capacity → warning with movable candidates.
- Retry of the same event or XP grant → applied once.
- Completed on web while desktop holds a stale reminder.
- PC asleep at reminder time; two reminders due together; no internet.
- 4th login revokes the oldest session.
- User A cannot read or change user B's quests or runs.

---

## 14. Open questions

- Partial XP percentages (50% minimum, 150% cap?) and the level curve (every 1,000 XP?).
- Whether timed quests default to showing on the calendar.
- Exact mascot copy and art.
- How much cyberpunk wording stays in daily use (all wording lives in `copy/en.ts`, so this is a one-file change).
