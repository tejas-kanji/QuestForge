# ⚔️ QuestForge

> An AI-powered personal planner that turns your goals into RPG quests. Create quests, break them into sub-quests with an AI quest master, tick them off, earn XP, and level up.

QuestForge treats your real life like a game. A morning workout, a side project, or an AI quiz maker app becomes a **quest**. Each day the AI asks what you want to work on and generates **sub-quests** for it. Every completion is logged with timestamps and time taken, and it earns you XP.

## ✨ Features

These are the product goals. None of them are in the app yet.

- **Quests and sub-quests**: create quests manually or by chatting with the AI, which suggests sub-quests (e.g. "100 push-ups", "Set up Tailwind theme").
- **Main and linked quests**: organize big goals into main quests with side quests and dependencies.
- **Quest states**: `pending` → `in_progress` → `in_review` → `completed`, plus `archived`.
- **Full timeline**: every quest records when it was created, started and finished, plus `time_taken`.
- **Daily AI check-in**: when you open the app, the quest master reviews what's done, asks what you want to tackle today, and generates the next sub-quests.
- **AI-assigned XP**: the AI rates each quest by difficulty and expected time (recurring quests like a workout have fixed XP).
- **Levels**: every 1,000 XP is a level up.
- **Personalized progress notes**: AI summaries of how you're doing and whether you're on track.
- **Reminders**: a scheduler nudges you about pending and left-out tasks.

## 🧱 Tech Stack

Installed today (see `package.json`, package manager `bun@1.4.4`):

| Layer | Choice | Where it lives |
|---|---|---|
| Runtime and scripts | Bun | `bun install`, `bun run dev`, `bun run build`, `bun run lint` |
| Framework | Next.js 16 (App Router) | `app/` |
| UI | React 19 | `app/layout.tsx`, `app/page.tsx` |
| Language | TypeScript | `tsconfig.json` |
| Styling | Tailwind CSS 4 | `app/globals.css` |
| Icons | Lucide React | `lucide-react` |
| Client state | Zustand, with Immer for nested updates | `lib/stores/` (not created yet) |
| Auth | Supabase Auth (`@supabase/ssr`) | `lib/supabase/`, `app/(auth)/login/` |
| Lint and format | Biome | `biome.json` |

Chosen, not installed yet. Do not treat these as present until the matching roadmap phase lands:

| Layer | Choice | Planned home |
|---|---|---|
| Database | Supabase PostgreSQL + RLS | Supabase dashboard |
| AI | LLM API, server-side only | `app/api/ai/` |
| Reminders | Route handler plus a local Bun scheduler, later swappable for hosted cron | `app/api/cron/reminders/route.ts`, `scripts/scheduler.ts` |

## 🗂️ Data Model

Planned tables. Create them in the Supabase project. This repo does not keep SQL migrations.

- `quests`: title, type (`recurring` | `project`), status, parent quest, XP reward, created/started/completed timestamps, time taken
- `sub_quests`: belongs to a quest, planned day, status, XP reward, source (`manual` | `ai`)
- `quest_links`: dependencies between quests
- `xp_log`: every XP gain (level is derived from the total, never stored)
- `daily_summaries`: AI-written progress notes

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.4+ (this repo pins `bun@1.4.4` in `package.json`)
- A [Supabase](https://supabase.com) project (for sign-in at `/login`)
- An API key for your AI provider, once the AI routes exist

### Setup

```bash
git clone https://github.com/<your-username>/questforge.git
cd questforge
bun install
cp .env.example .env.local   # Windows: copy .env.example .env.local
```

Set server-only Supabase env vars from [Supabase → Project Settings → API](https://supabase.com/dashboard/project/_/settings/api) (use the **secret** key, never expose it to the browser):

```env
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SECRET_KEY=your-secret-key
```

Auth is custom (`users` / `sessions` cookies), not Supabase Auth.

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in at [http://localhost:3000/login](http://localhost:3000/login).

Other scripts that exist now:

```bash
bun run lint     # biome check
bun run format   # biome format --write
bun run build
```

Quest and cron env vars are still roadmap-only:

```env
# SUPABASE_SECRET_KEY is set above; alias SUPABASE_SERVICE_ROLE_KEY also works
ANTHROPIC_API_KEY=your-ai-api-key                 # server-side only
CRON_SECRET=a-long-random-string
```

## ⏰ Reminders

Not built yet. The plan is a protected route handler at `app/api/cron/reminders/route.ts` that checks pending sub-quests and sends a notification. A Bun script, `scripts/scheduler.ts` (`bun run scheduler`), calls that route on a schedule. The cron process stays dumb so it can later be replaced by Supabase `pg_cron`, GitHub Actions, or Vercel Cron. Reminders should be idempotent so overlapping runs do not send duplicates.

## ⭐ XP and Levels

- Recurring quests (e.g. morning workout) have a fixed XP value.
- Side quests are typically 100 to 250 XP, based on difficulty.
- Large projects get a bigger XP pool based on difficulty and expected time.
- XP is assigned when a quest is created and clamped to allowed ranges on the server.
- **Level = floor(total XP / 1000) + 1**

## 🗺️ Project layout

Names below match the App Router tree. Anything marked **now** is in the repo. Everything else is the target path for that work.

```
app/
  layout.tsx                 now — root layout; still titled "Create Next App"
  page.tsx                   now — starter home. Removed once `(app)/page.tsx` owns `/`
  globals.css                now — Tailwind 4 tokens (zinc starter, body font is Arial)
  (auth)/login/page.tsx      sign-in
  (app)/layout.tsx           signed-in shell: nav, XP, level
  (app)/page.tsx             Today, the daily check-in (route `/`)
  (app)/quests/page.tsx      quest board
  (app)/quests/new/page.tsx  create a quest
  (app)/quests/[id]/page.tsx quest detail, sub-quests, links, timer
  (app)/log/page.tsx         timeline
  (app)/progress/page.tsx    AI progress notes
  api/quests/route.ts        quest reads and writes
  api/ai/quests/route.ts     suggest sub-quests
  api/ai/check-in/route.ts   daily check-in
  api/ai/summary/route.ts    progress note
  api/cron/reminders/route.ts
components/                  shared UI (folder does not exist yet)
lib/                         supabase clients, XP math, shared types
lib/stores/                  Zustand stores (folder does not exist yet)
scripts/scheduler.ts         local reminder tick
public/                      now — starter SVGs only
```

## 🛣️ Roadmap

Nothing in the old checklist is done. `app/page.tsx` is still the Next.js starter. Each phase lists the screen, the components, and the domain work so a box is only checked when all three exist.

### 0. Replace the starter

- [ ] **UI** — QuestForge title and description in `app/layout.tsx`. Home copy in `app/page.tsx` that says what the app is, with empty states for "no quests yet" instead of the Next and Vercel links.
- [ ] **Theme** — RPG tokens in `app/globals.css` (`@theme`): background, surface, accent, XP, and status colors. Point `body` at the Geist font variables already set in `app/layout.tsx` (it currently falls back to Arial).
- [ ] **Components** — `components/shell/app-shell.tsx` (header, nav, main). No feature components yet.

### 1. Auth, schema, and manual quests

- [ ] **Domain** — Tables in the Supabase project for `quests`, `sub_quests`, `quest_links`, `xp_log`, `daily_summaries`, plus RLS so a user only sees their rows. `.env.example` with the keys listed above.
- [ ] **Domain** — `lib/supabase/client.ts` and `lib/supabase/server.ts`. `lib/types/quest.ts` for status (`pending`, `in_progress`, `in_review`, `completed`, `archived`), type (`recurring`, `project`), and source (`manual`, `ai`).
- [ ] **UI** — `app/(auth)/login/page.tsx`. Signed-in routes under `app/(app)/`.
- [ ] **UI** — Quest board `app/(app)/quests/page.tsx`, create `app/(app)/quests/new/page.tsx`, detail `app/(app)/quests/[id]/page.tsx`. Include `loading.tsx` and `error.tsx` beside those pages.
- [ ] **Components** — `components/quest/quest-form.tsx`, `quest-card.tsx`, `sub-quest-list.tsx`, `status-badge.tsx`.
- [ ] **Domain** — `app/api/quests/route.ts` (and `[id]`) for create, edit, status changes, and manual sub-quests. Server checks ownership. XP is not awarded in this phase.

### 2. XP, levels, and the quest log

- [ ] **Domain** — `lib/xp.ts`: fixed XP for recurring quests, clamped ranges for side quests and projects, `level = floor(totalXp / 1000) + 1`. Writes go to `xp_log` only when status becomes `completed`, with `time_taken` from start and completed timestamps.
- [ ] **UI** — Start and complete controls on the quest detail page. Timeline at `app/(app)/log/page.tsx` (created, started, completed, time taken).
- [ ] **Components** — `components/xp/xp-bar.tsx`, `components/xp/level-badge.tsx` in the shell. `components/log/timeline.tsx`.

### 3. AI quest creation

- [ ] **Domain** — `app/api/ai/quests/route.ts`. The model key stays on the server. Response is validated and XP is clamped with `lib/xp.ts` before insert. Sub-quests store `source: "ai"`.
- [ ] **UI** — Chat entry on the create page and on quest detail ("suggest sub-quests").
- [ ] **Components** — `components/ai/quest-chat.tsx` (messages, pending state, accept or discard a suggestion).

### 4. Daily check-in

- [ ] **UI** — Add `app/(app)/page.tsx` as Today (route `/`): what is done, what is still open, and a prompt for what to work on. Delete the starter `app/page.tsx` in the same change so the two files do not both claim `/`.
- [ ] **Domain** — `app/api/ai/check-in/route.ts` reads open quests and returns sub-quests for the chosen day (`sub_quests.planned_day`).
- [ ] **Components** — `components/check-in/check-in-panel.tsx`.

### 5. Linked quests

- [ ] **Domain** — Use `quest_links` for blocked-by relationships. Completing a quest does not auto-complete its parent. A quest with open blockers cannot move to `completed`.
- [ ] **UI** — Link picker on quest detail (main quest, side quests, blockers).
- [ ] **Components** — `components/quest/quest-links.tsx`.

### 6. Progress notes

- [ ] **Domain** — `app/api/ai/summary/route.ts` writes `daily_summaries` (on track or not, tied to XP and completed quests). One summary per user per day.
- [ ] **UI** — `app/(app)/progress/page.tsx`.
- [ ] **Components** — `components/progress/summary-card.tsx`.

### 7. Reminders

- [ ] **Domain** — `app/api/cron/reminders/route.ts` guarded by `CRON_SECRET`. Idempotent sends for pending and skipped sub-quests. `scripts/scheduler.ts` and a `"scheduler"` script in `package.json` (`bun run scheduler`).
- [ ] **UI** — Settings for channel and quiet hours. Browser notifications first. Telegram only after the browser path works.
- [ ] **Components** — `components/settings/reminder-settings.tsx`.

### 8. RPG polish

- [ ] **Theme** — Quest card frames, status colors, and a level-up moment driven by the tokens from phase 0. Respect `prefers-reduced-motion`.
- [ ] **UI** — Empty, loading, and error states on Today, the board, the log, and progress. Usable at a phone width (the shell nav collapses).
- [ ] **Components** — Shared `components/ui/` pieces those screens actually share (button, field, dialog). Add a component only when a second screen needs it.

### 9. Hosted deployment

- [ ] **Domain** — Production env for the Supabase and AI keys, cron hitting `app/api/cron/reminders/route.ts` without `scripts/scheduler.ts`.
- [ ] **UI** — `bun run build` succeeds and the signed-in loop works against the hosted database: sign in, create a quest, complete it, see XP.

### Gaps the old list skipped

- **UI** — No auth screen, no quest board, no detail view, no timer, no log, no settings, no loading or error UI. The current page is the starter.
- **Theme** — Tokens are the Tailwind starter. Dark mode follows the OS, and there is no quest or XP color system.
- **Components** — There is no `components/` directory. Feature UI cannot be shared across routes until that exists.
- **Domain** — No Supabase client, no tables in the hosted database yet, no RLS, no API routes, no XP module, no env example, and no scheduler script. `bun run scheduler` will fail until phase 7 adds it.

## 🤝 Contributing

Issues and pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

## 📄 License

[MIT](LICENSE)