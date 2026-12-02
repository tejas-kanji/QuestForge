# QuestForge — open work (fill in as you go)

Use this list to track what is still stubbed or broken. Check off when done.

## Immediate (from dev server)

- [x] **`lib/auth/session-db.ts`** — export `lookupSessionByTokenHash` (was empty → 500 on `/login` and middleware).
- [ ] Confirm login → cookie → `/waiting` or `/` after restart (`bun dev`).

## Auth & sessions

- [ ] **`lib/account/signup.ts`** — move signup insert here (or keep `login/actions.ts` and delete stub).
- [ ] Signup UX: show success on `/login` (query param or flash) after `signUpFromClient`.
- [ ] Generic errors on duplicate `username` (avoid leaking “user exists” if you care).
- [ ] **`deleteSession` on client** — optional `useSessionStore` cleanup removed; header logout is server-only (OK).

## Admin approval (`is_authorized`)

- [ ] **`app/(admin)/users/page.tsx`** — list users; approve / revoke.
- [ ] **`lib/account/authorize.ts`** — `setAuthorized(userId, true|false)`.
- [ ] **First admin** — run SQL in `docs/auth_schema.sql` §5 on your row in Supabase.

## Profile & settings

- [ ] **`app/(app)/settings/page.tsx`** — `requireAuthorized` + form wired to **`lib/profile/update.ts`**.
- [ ] **`user_settings` table** — add when ready (timezone, theme, reminders).

## Legal / marketing (forms already link here)

- [ ] **`/terms`** route (linked from login/signup).
- [ ] **`/privacy`** route.

## Infra / DX

- [ ] **Middleware → proxy** — Next 16 warns about `middleware.ts`; migrate when you’re ready (`npx @next/codemod@canary middleware-to-proxy .`).
- [ ] **`.env`** — only `SUPABASE_URL` + `SUPABASE_SECRET_KEY` (remove unused publishable key).
- [ ] **Prod** — `secure: true` on session cookie (already gated on `NODE_ENV`).

## Later (app features)

- [ ] Quests CRUD, XP, reminders cron (see `README.md`).

---

_Add your own bullets under each section as you discover gaps._