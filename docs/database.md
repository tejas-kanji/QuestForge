You need 12 tables. Auth is custom: this app stores the account, not Supabase Auth. `quest_links` and the old `sub_quests` table are gone, since everything is one `quests` entity now.

`users` is the account. Login reads `users.email` and `users.password_hash`. `profiles` is the public identity (username, avatar, bio) and is never used to sign in. `user_settings` is private preferences. Both share `users.id`. The password itself is never stored. `password_hash` is an Argon2id PHC string, which already contains the salt and the cost parameters.

Every id is a UUID v4. `profiles.id` equals `users.id`. Every primary key defaults to `gen_random_uuid()`. The client may supply `crypto.randomUUID()` instead. Ids inside JSON (`steps`, `references`) are UUID v4 strings.

#	Table	Purpose
1	users	Account: email, password hash, and approval
2	sessions	Login sessions
3	profiles	Public identity
4	user_settings	Private preferences
5	reserved_usernames	Blocked usernames
6	quests	Templates, primary quests, and secondary quests
7	conversations	Chat threads
8	messages	Chat messages
9	ai_action_log	Audit trail and undo
10	xp_log	XP history (level is derived)
11	daily_summaries	AI progress notes
12	reminder_log	Prevents duplicate reminders

## Pseudo schema

```
1. USERS  (the auth account)
├─ id                    uuid PK default gen_random_uuid()
├─ email                 text not null, unique, lowercase
├─ password_hash         text not null  -- Argon2id PHC string, never the password
├─ is_authorized         boolean not null default false
├─ role                  text not null default 'user'  -- user | admin
├─ email_verified_at     timestamptz null
├─ disabled_at           timestamptz null
├─ created_at            timestamptz not null default now()
└─ updated_at            timestamptz not null default now()
    email lives here only
    no password column and no separate salt column
    is_authorized starts false; an admin sets it true before the account can use the app
    the first admin is approved with SQL, because the admin site is closed until then

2. SESSIONS
├─ id                    uuid PK default gen_random_uuid()
├─ user_id               uuid not null → users.id (on delete cascade)
├─ token_hash            text not null, unique  -- SHA-256 of the cookie value
├─ expires_at            timestamptz not null
├─ revoked_at            timestamptz null
└─ created_at            timestamptz not null default now()
    the cookie holds a random secret; the database holds only token_hash

3. PROFILES
├─ id                    uuid PK → users.id (on delete cascade)
├─ username              text null, lowercase, ^[a-z0-9_]{3,20}$
├─ display_name          text not null
├─ avatar_url            text null
├─ bio                   text null
├─ username_changed_at   timestamptz null
├─ deleted_at            timestamptz null (soft delete)
├─ created_at            timestamptz not null default now()
└─ updated_at            timestamptz not null default now()
    unique (username) where username is not null and deleted_at is null
    username null until the user claims one (signup inserts the profile in the same transaction as the user)
    freeing a soft-deleted profile releases its username

4. USER_SETTINGS
├─ user_id               uuid PK → profiles.id (on delete cascade)
├─ timezone              text not null default 'Asia/Kolkata'
├─ theme                 text not null default 'system'  -- light | dark | system
├─ reminders_enabled     boolean not null default true
├─ reminder_time         time not null default '08:00'   -- local to timezone
├─ notification_channel  text not null default 'in_app'  -- in_app | email | telegram
├─ telegram_chat_id      text null
├─ created_at            timestamptz not null default now()
└─ updated_at            timestamptz not null default now()
    timezone must exist in pg_timezone_names (trigger; a check constraint cannot subquery)

5. RESERVED_USERNAMES
└─ username              text PK, lowercase, same pattern as profiles.username
    writes: service role only
    reads: a security definer function `username_available(text)`, not a public table scan

6. QUESTS
├─ id                    uuid PK default gen_random_uuid()
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ parent_id             uuid null → quests.id
│                        null = primary quest; set = secondary quest, one level only
├─ recurs_from           uuid null → quests.id
│                        set = this row is one day's instance of a template
├─ title                 text not null, 1..120 chars
├─ description           text null
├─ status                text not null default 'pending'
│                        pending | in_progress | in_review | completed | archived
├─ source                text not null default 'manual'  -- manual | ai
├─ priority              text not null default 'medium'  -- low | medium | high
├─ priority_ai           text null                        -- low | medium | high
├─ priority_reason       text null, max 160 chars
├─ xp_reward             int not null, 0..10000
├─ xp_reward_ai          int null, 0..10000
├─ xp_reward_reason      text null, max 160 chars
├─ tags                  text[] not null default '{}'
├─ references            jsonb not null default '[]'  -- [{ id, label, url, note }]
├─ steps                 jsonb not null default '[]'  -- [{ id, text, done, children }]
├─ scheduled_for         date null
├─ due_at                timestamptz null
├─ recurrence            jsonb null  -- template only, e.g. { "freq": "daily" }
├─ position              int not null default 0
├─ origin_message_id     uuid null → messages.id (on delete set null)
├─ version               int not null default 1
├─ created_at            timestamptz not null default now()
├─ started_at            timestamptz null
├─ completed_at          timestamptz null
├─ time_taken_minutes    int null, >= 0
├─ deleted_at            timestamptz null
└─ updated_at            timestamptz not null default now()

7. CONVERSATIONS
├─ id                    uuid PK default gen_random_uuid()
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ quest_id              uuid null → quests.id (on delete set null)
│                        null = general planning chat
├─ title                 text null
├─ archived              boolean not null default false
├─ last_message_at       timestamptz null
├─ created_at            timestamptz not null default now()
└─ updated_at            timestamptz not null default now()

8. MESSAGES
├─ id                    uuid PK default gen_random_uuid()
├─ conversation_id       uuid not null → conversations.id (on delete cascade)
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ role                  text not null  -- user | assistant
├─ content               text not null default ''
├─ actions               jsonb not null default '[]'
├─ actions_status        text not null default 'none'
│                        none | pending_confirmation | applied | rejected | failed
├─ model                 text null
├─ tokens_in             int null, >= 0
├─ tokens_out            int null, >= 0
└─ created_at            timestamptz not null default now()
    actions_status is the batch gate (has the user confirmed this reply?).
    per-action truth lives in ai_action_log.

9. AI_ACTION_LOG
├─ id                    uuid PK default gen_random_uuid()
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ message_id            uuid null → messages.id (on delete set null)
├─ action_index          int not null, >= 0
├─ action_type           text not null
│                        create_quest | update_quest | set_status | add_steps |
│                        complete_step | reschedule | replan | add_reference | delete_quest
├─ action                jsonb not null
├─ quest_ids             uuid[] not null default '{}'
├─ status                text not null  -- applied | failed | rejected | undone
├─ error                 text null
├─ before                jsonb null
├─ after                 jsonb null
├─ applied_at            timestamptz null
└─ undone_at             timestamptz null
    unique (message_id, action_index) where message_id is not null
    audit rows survive if the message is deleted (message_id becomes null)

10. XP_LOG
├─ id                    uuid PK default gen_random_uuid()
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ quest_id              uuid null → quests.id (on delete set null)
├─ kind                  text not null  -- quest_completed | quest_reopened | bonus | adjustment
├─ xp                    int not null   -- negative only for quest_reopened or adjustment
├─ reason                text null
└─ created_at            timestamptz not null default now()
    unique (quest_id) where kind = 'quest_completed' and quest_id is not null
    quest_completed requires quest_id and xp > 0
    reopening writes quest_reopened (xp < 0) and does not reuse quest_completed
    bonus may omit quest_id

11. DAILY_SUMMARIES
├─ id                    uuid PK default gen_random_uuid()
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ period                text not null  -- daily | weekly
├─ period_start          date not null  -- the user's local date, or the local week start
├─ summary               text not null
├─ stats                 jsonb not null
│                        { completed, pending, xp_earned, time_taken_minutes, streak }
├─ model                 text null
└─ created_at            timestamptz not null default now()
    unique (owner_id, period, period_start)

12. REMINDER_LOG
├─ id                    uuid PK default gen_random_uuid()
├─ owner_id              uuid not null → profiles.id (on delete cascade)
├─ quest_id              uuid not null → quests.id (on delete cascade)
├─ reminder_date         date not null  -- the user's local date
├─ channel               text not null  -- in_app | email | telegram
├─ status                text not null  -- sent | failed
└─ sent_at               timestamptz null
    unique (quest_id, reminder_date, channel) where status = 'sent'
    a failed row can be retried; a sent row cannot be inserted again
```

## JSON shapes

`steps` is an array of:

```json
{ "id": "<uuid v4>", "text": "Set up Tailwind", "done": false, "children": [] }
```

`children` uses the same object. Depth cap is 3, enforced in the write path (Zod), not by a check constraint.

`references` is an array of:

```json
{ "id": "<uuid v4>", "label": "Spec", "url": "https://example.com", "note": null }
```

`url` is either null or an `http`/`https` URL. `recurrence`, when set, is `{ "freq": "daily" | "weekly" | "weekdays", "interval": 1 }`.

## Checks

Text status columns use `check` constraints, not Postgres enums, so adding a value is a normal migration.

Quests:

- `parent_id is null or parent_id <> id`
- `recurs_from is null or recurs_from <> id`
- `recurrence is null or recurs_from is null` (a row is a template or an instance, not both)
- `recurs_from is null or scheduled_for is not null`
- `completed_at is null or started_at is not null`
- `started_at is null or started_at >= created_at`
- `completed_at is null or completed_at >= started_at`
- `status = 'completed'` implies `completed_at` and `started_at` are set
- `status = 'in_progress'` implies `started_at` is set and `completed_at` is null
- `status = 'pending'` implies `started_at` and `completed_at` are null
- `char_length(title) between 1 and 120`
- `xp_reward between 0 and 10000`, same bound for `xp_reward_ai` when set
- `time_taken_minutes is null or time_taken_minutes >= 0`
- `tags` saved lowercase with duplicates removed (trigger)
- `steps` and `references` are JSON arrays (check). Field shape is Zod's job.

XP:

- `kind = 'quest_completed'` implies `quest_id is not null` and `xp > 0`
- `kind = 'quest_reopened'` implies `xp < 0`
- `kind in ('bonus', 'adjustment')` implies `xp <> 0`

Messages:

- `role = 'user'` implies `actions = '[]'` and `actions_status = 'none'`
- `tokens_in` and `tokens_out` are null or `>= 0`

## Triggers

A check constraint cannot see other rows. These triggers close that gap:

1. Signup is one transaction in the app: insert `users`, then `profiles` with the same id, then `user_settings`. There is no `auth.users` trigger.
2. `set_updated_at` on every table that has `updated_at`.
3. `quests_bump_version` on quest update: `version = version + 1`. Clients send the version they read; the update includes `where version = $expected`.
4. `profiles_username`: lowercase, regex, not in `reserved_usernames`, and at most one change per 30 days once `username_changed_at` is set.
5. `quests_same_owner`: a child, an instance, and its template share `owner_id`. The parent of a secondary quest is a primary quest (`parent.parent_id is null`) and is not itself an instance. The template referenced by `recurs_from` has `recurrence` set and `deleted_at is null`.
6. `conversation_same_owner`: `conversations.owner_id` equals the linked quest's `owner_id`.
7. `message_same_owner`: `messages.owner_id` equals the conversation's `owner_id`. `quests.origin_message_id` belongs to the same owner.
8. `user_settings_timezone`: `timezone` exists in `pg_timezone_names`.
9. `quests_normalize_tags`: lowercase, trim, drop empties and duplicates.

Soft delete does not fire `on delete`. Deleting a parent quest in the app also sets `deleted_at` on its secondary quests. Database `on delete` above applies only to a real `delete`. Deleting a `users` row cascades to `profiles` and everything owned through it. `disabled_at` locks the account without deleting it.

`time_taken_minutes` stays a normal column because a timer can pause. It is not a generated `completed_at - started_at`. Both timestamps and the minutes are stored; the check only requires minutes `>= 0`.

## Recurrence

One quest row has one `status`. A daily workout cannot stay a single row and also be completed every morning.

- The template row holds `recurrence` and is never completed. Its status stays `pending` or `archived`.
- Each day gets an instance: `recurs_from` points at the template, `scheduled_for` is that local date, and that instance has its own status, timestamps, and XP.
- Unique `(recurs_from, scheduled_for) where deleted_at is null` so the check-in cannot create Tuesday's workout twice.
- Secondary quests of an instance use `parent_id`. They do not also set `recurs_from`.

## Indexes

Partial indexes exclude soft-deleted rows so the board and Today view stay small.

- `quests (owner_id, scheduled_for) where deleted_at is null` — today, tomorrow, calendar
- `quests (owner_id, status) where deleted_at is null` — the board
- `quests (parent_id) where deleted_at is null` — secondary quests
- `quests (recurs_from, scheduled_for) where deleted_at is null` — unique, instances of a template
- `quests` GIN on `tags`
- `conversations (owner_id, last_message_at desc)`
- `messages (conversation_id, created_at)` — chat history
- `ai_action_log (message_id)` — undo
- `xp_log (owner_id, created_at)` — XP totals
- `reminder_log (owner_id, reminder_date)`

## Auth and row access

Sign-in loads `users` by email, verifies the password against `password_hash`, then inserts a `sessions` row and sets an httpOnly cookie. The cookie value is the secret. The database stores `token_hash` only. A request is authenticated when that hash matches a row with `revoked_at is null`, `expires_at > now()`, and `users.disabled_at is null`.

`is_authorized` is the approval gate. It lives on `users`, next to the password hash, because it decides whether the account may enter. New rows stay `false`. App routes require `is_authorized`. A signed-in user who is still `false` only sees a waiting page. Admin routes require `role = 'admin'` and `is_authorized`. Setting the flag to `false` again removes access on the next request. `disabled_at` is a separate lock: it rejects the session even for an admin.

The browser does not query Postgres. Server code checks the session, then reads and writes with the service role, always scoped to `session.user_id`. Supabase `auth.uid()` is not the current user under this setup, so RLS is a backstop, not the login check.

| Table | Who can touch it through the anon key |
|---|---|
| users, sessions | nobody (password hashes and session hashes stay server-side) |
| user_settings, reserved_usernames | nobody |
| profiles | select where `deleted_at is null`; no insert, update, or delete |
| quests and the other owner tables | nobody |

`profiles` is the only row another person can see, and only through server routes that return the public fields. `user_settings` holds `telegram_chat_id` and stays private. Denormalized `owner_id` on messages and the action log is what queries filter on. The same-owner triggers stop a write from attaching a row to someone else's conversation or quest. The reminder cron uses the service role and must filter by `owner_id` itself.

XP is awarded in the same transaction as the status change to `completed`. The partial unique index is what stops double XP if two requests race.

## Derived, not stored

- Level is `greatest(floor(sum(xp_log.xp) / 1000) + 1, 1)` for that owner. Clamp at 1 so a negative adjustment cannot produce level 0.
- Streak is computed from completed instances with `scheduled_for`, in the user's timezone.
- "Pending today" is quests with `scheduled_for = <local date>`, an open status, and `deleted_at is null`.

## Insert order

These foreign keys are nullable on purpose, because quests and messages point at each other:

1. Conversation with `quest_id` null.
2. Message in that conversation.
3. Quest with `origin_message_id`.
4. Set `conversations.quest_id`.

`origin_message_id` and `conversations.quest_id` use `on delete set null`, so dropping a chat does not drop the quest, and dropping a quest does not drop the chat.

## Deferred

A `quest_links` table, when you want graph-style dependencies. Until then, a quest with a blocker is an application rule, not a foreign key.

## Where the schema lives

Tables are created in the Supabase project (SQL editor or table editor). This repo does not store migrations. `docs/database.md` is the design to follow while you build those tables. The Next.js app does not create tables at runtime. App code reads and writes rows through the server client.
