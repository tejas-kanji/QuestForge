# QuestForge — project structure

Feed this file to a reviewer before asking for changes. It describes the repo as it exists in code. `README.md` and parts of `docs/database.md` are older plans and disagree with the tree below. When they conflict, trust this file and the source it names.

Do not invent a `/quests` route, a `sub_quests` table, or Supabase Auth. Those are not in the app.

## Product

QuestForge is a personal planner that shows the signed-in user's quests as RPG-style cards. Auth is custom (username + password). Postgres is hosted on Supabase and reached only from the server with the service-role key.

Implemented today:

- Sign up, sign in, sign out, session cookie, approval gate (`is_authorized`), admin role check in middleware.
- Home `/` loads that user's quests on the server and renders cards.

Not implemented (stubs or docs only): quest create/edit, steps UI, XP, profiles editor, admin approval UI, AI, reminders. See `docs/TODO.md`.

## Stack

| Piece | Choice |
| --- | --- |
| Package manager | Bun 1.4 (`package.json` `packageManager`) |
| Framework | Next.js 16 App Router, `cacheComponents: true` (`next.config.ts`) |
| UI | React 19, Tailwind CSS 4 (`app/globals.css`), Lucide |
| Language | TypeScript, path alias `@/` → repo root |
| Lint | Biome (`biome.json`). `bun run lint` |
| Client state | Zustand + Immer, used by the login and signup forms |
| Database client | `@supabase/supabase-js` service role. Not Supabase Auth |

Scripts: `bun dev`, `bun run build`, `bun run typecheck`, `bun run lint`, `bun run supabase:ping`.

Env (server only, never `NEXT_PUBLIC_`): `SUPABASE_URL`, `SUPABASE_SECRET_KEY`.

## Tree

```
app/
  layout.tsx                 Root html shell, fonts, data-theme
  not-found.tsx              Unknown URL for a request that reaches the app
  global-error.tsx           Root error UI when the root layout fails
  globals.css                Tailwind v4 theme tokens (jade-guild, cyberpunk, crimson-desert)
  terms/page.tsx             /terms
  privacy/page.tsx           /privacy
  auth/callback/route.ts     Stub. Custom sessions do not use Supabase OAuth
  (auth)/
    login/                   /login  form, zustand store, server actions
    signup/                  /signup
    waiting/                 /waiting  signed in but not is_authorized
  (dashboard)/               URL is still /
    layout.tsx               requireAuthorized, header, username
    page.tsx                 Home. Renders QuestsGrid
    loading.tsx
    error.tsx
    _components/quests-grid/ QuestCard + QuestsGrid (private folder, not a route)
  (app)/
    layout.tsx               requireAuthorized gate
    settings/page.tsx        /settings stub
  (admin)/
    layout.tsx
    users/page.tsx           /users stub
components/
  auth-status.tsx            Server component. Email or username in the header
  theme-switcher.tsx
  questforge-header/         Header + logout button
lib/
  auth/                      Session cookie, lookup, password, requireAuthorized
  data/quests/               Quest read model and list query. Status list lives in types.ts
  account/                   signup.ts and authorize.ts stubs
  profile/update.ts          Stub
  supabase/                  env, service client, browser client, ping
middleware.ts                Auth redirects on every matched request
docs/
  auth_schema.sql            users, sessions, profiles (source of truth for auth tables)
  database.md                Planned 12-table domain model. Not fully applied
  quest_schema.sql           Duplicate of auth_schema.sql. Do not treat as the quests DDL
  TODO.md                    Open work
  quests_constraints.sql     Status check and user/date index. Not applied yet
scripts/supabase-ping.ts
```

Parentheses are Next.js route groups. They do not appear in the URL. `_components` is a private folder and is not a route.

## Routes

| URL | File | Who can open it |
| --- | --- | --- |
| `/` | `app/(dashboard)/page.tsx` | Authorized session. This is the quest board |
| `/login`, `/signup` | `app/(auth)/…` | Anonymous. Authorized users are sent to `/` |
| `/waiting` | `app/(auth)/waiting/page.tsx` | Signed in, `is_authorized` is false |
| `/settings` | `app/(app)/settings/page.tsx` | Middleware requires an authorized session. Page itself is a stub |
| `/users` | `app/(admin)/users/page.tsx` | Middleware requires `role = admin`. Page itself is a stub |
| `/terms`, `/privacy` | `app/terms/page.tsx`, `app/privacy/page.tsx` | Public. Middleware does not require a session |

There is no `/quests` page. Do not add one unless the product decision changes. The board is `/`.

## Request flow

1. `middleware.ts` reads the `qf_session` cookie, hashes it, and loads the session (`lib/auth/session-lookup-edge.ts` → `lib/auth/session-db.ts`).
2. No session → redirect to `/login?next=…`, except `/login` and `/signup`.
3. Session but not `is_authorized` → `/waiting`.
4. Authorized user hitting `/login`, `/signup`, or `/waiting` → `/`.
5. Path starts with `/users` and role is not `admin` → `/`.
6. `(dashboard)/layout.tsx` calls `requireAuthorized()` again, then renders the header.
7. `(dashboard)/page.tsx` renders `QuestsGrid`, which calls `getQuestLists()`.

`requireAuthorized` lives in `lib/auth/require-auth.ts`. It uses `getSessionUser()` (`lib/auth/session.ts`), which calls `connection()` from `next/server` because `cacheComponents` is on. Do not call session helpers during static shell generation.

Middleware and the server component each query Postgres. That is two lookups per navigation. There is no request-level `cache()` around the lookup yet.

## Auth

Cookie `qf_session` (`lib/auth/session-constants.ts`, `lib/auth/cookies.ts`):

- Value is a random secret. The database stores only `SHA-256(secret)` in `sessions.token_hash`.
- `httpOnly`, `sameSite: lax`, `secure` in production, path `/`.
- Do not put user id, role, display name, or avatar in the cookie or in `localStorage`.

`users` holds the login: `username`, `password_hash` (Argon2id), optional `email`, `is_authorized`, `role` (`user` | `admin`), `disabled_at`.

`profiles` is 1:1 with `users` (`id`). `display_name` and `avatar_url` are not loaded with the session today. `getSessionUser()` returns `id`, `username`, `email`, `role`, `isAuthorized` only.

Login and signup mutations are Server Actions in `app/(auth)/login/actions.ts`. The form state is Zustand (`use-login-store.ts`, `use-signup-store.ts`). `lib/account/signup.ts` is a stub and is not what signup calls.

Logout: `deleteSession()` sets `sessions.revoked_at` and clears the cookie.

All Supabase access from server code uses `createClient()` in `lib/supabase/server.ts`, which re-exports the service-role client. RLS is not the authorization check. Every query must filter by the session user id.

## Quests

Read path:

```
app/(dashboard)/page.tsx
  → app/(dashboard)/_components/quests-grid/quests-grid.tsx   (async Server Component)
    → lib/data/quests/lists.ts   getQuestLists()
      → requireAuthorized()
      → supabase.from("quests") where user_id = session user
```

`lists.ts` is `import "server-only"`. It is not a `"use server"` file. Do not turn reads into Server Actions. Writes, when they exist, should be thin actions under `app/(dashboard)/` that call `lib/data/quests/`.

`lib/data/quests/types.ts` is the UI type: `id`, `title`, `description`, `tags`, `start_date`, `end_date`, `status`, `type` (`main` if `parent_quest_id` is null, otherwise `subquest`).

### Live `quests` columns

Confirmed against the running Supabase project. This is what queries must use:

`id`, `user_id`, `parent_quest_id`, `title`, `description`, `tags`, `status`, `start_date`, `end_date`, `completed_at`, `created_at`, `updated_at`

`getQuestLists` selects the display columns, filters `user_id`, and orders by `created_at` descending. Statuses seen in data: `pending`, `in_progress`. The type also allows `in_review`, `completed`, `archived`.

### Doc drift (do not "fix" the query to match the plan)

| Source | What it says | Reality |
| --- | --- | --- |
| `docs/database.md` | `owner_id`, `parent_id`, `steps` jsonb, `deleted_at`, `scheduled_for`, `due_at` | Not the live table |
| `docs/quest_schema.sql` | Copy of the auth schema | Not quest DDL |
| `README.md` | Supabase Auth, `app/page.tsx`, separate `sub_quests` table, quest board at `app/(app)/quests/page.tsx` | Stale |

`docs/auth_schema.sql` matches the auth tables (`users`, `sessions`, `profiles`) and is the auth DDL to follow.

## Where new code goes

| Kind of change | Place |
| --- | --- |
| Page the signed-in user sees at `/` | `app/(dashboard)/` |
| UI only used by that page | `app/(dashboard)/_components/` |
| Quest reads | `lib/data/quests/` as plain async functions |
| Quest writes | Server Action next to the form, calling `lib/data/quests/` |
| Login / logout | `app/(auth)/login/actions.ts` |
| Account approval, signup persistence | `lib/account/` |
| Profile edits | `lib/profile/` |
| Shared chrome | `components/` |
| Session, cookie, password | `lib/auth/` |

Do not query Supabase from a Client Component. Do not pass a user id from the client into a read; take it from `requireAuthorized()`.

## Reviewer notes

- Next 16 warns that `middleware.ts` should become `proxy`. Left as middleware on purpose until that migration is done.
- `cacheComponents` is enabled. Quest lists are not wrapped in `"use cache"`. Session reads must stay request-bound (`connection()`).
- `QUEST_STATUSES` in `lib/data/quests/types.ts` is the only status list. `docs/quests_constraints.sql` repeats it as a check constraint and still needs to be run.
- Settings, admin users, `lib/account/signup.ts`, `lib/account/authorize.ts`, and `lib/profile/update.ts` are stubs.
