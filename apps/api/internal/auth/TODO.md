# Auth feature: TODO

Spec: `docs/specs/questforge-structure.md` §4.1 (tables), §6 (endpoints), §10 (security); ADR 0008 §3 (hashing, login protection).
Copy the `internal/quest` layout: domain → ports → app → adapters. Each file below has its own TODO comments.

Work in this order. Tick as you go.

## 1. Database (users, profiles, sessions)
- [ ] Rename `db/migrations/00002_create_users_and_profiles.sql.todo` to `.sql` and fill it in (goose and sqlc ignore it until then).
- [ ] Add `user_id` foreign keys later in a separate migration (quests.user_id → users.id) once real users exist; the dev user `00000000-…-0001` must exist first or be migrated.
- [ ] Rename `db/queries/auth.sql.todo` to `.sql`, write the queries, run `just gen`.
- [ ] `just db-reset` (or `bun run dev --reset-db`) and check the constraints by hand.

## 2. Contract (contracts/openapi.yaml), then `just gen`
- [ ] `POST /v1/auth/register` (username, password, display_name, timezone) → 201, user is pending.
- [ ] `POST /v1/auth/login` (username, password) → 200 + session cookie (web) or token (desktop); 401; 403 `pending_approval`; 429.
- [ ] `POST /v1/auth/logout` → 204.
- [ ] `GET /v1/me` → user + profile. `PATCH /v1/me/settings` (display_name, timezone).
- [ ] Admin: `GET /v1/admin/users?status=pending`, `POST /v1/admin/users/{id}/approve`.
- [ ] `maxLength` on every string; error shape `{code, message, request_id}`.

## 3. Domain (`internal/auth/domain`)
- [ ] `user.go`: User entity, username rule `^[a-z0-9_]{3,30}$` (lowercase first), roles.
- [ ] `profile.go`: Profile entity, display name length, IANA timezone check (`time.LoadLocation`).
- [ ] `session.go`: Session entity, expiry rules (idle + absolute), max 3 active.
- [ ] `errors.go`: ErrInvalidCredentials, ErrPendingApproval, ErrUsernameTaken, ErrNotFound.
- [ ] Table-driven tests for every rule.

## 4. Ports (`internal/auth/ports`)
- [ ] UserRepository, SessionRepository, PasswordHasher, TokenGenerator, Clock.

## 5. Use cases (`internal/auth/app`), one per file
- [ ] `register.go`, `login.go`, `logout.go`, `get_me.go`, `update_settings.go`, `approve_user.go`.

## 6. Adapters
- [ ] `adapters/argon2`: argon2id hasher (m=64MiB, t=3, p=4, 16-byte salt, 32-byte key, PHC string, rehash check, semaphore 4–8). Needs `golang.org/x/crypto`.
- [ ] `adapters/postgres`: repos on sqlc.
- [ ] `adapters/http`: implements the generated auth operations; sets the session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`).

## 7. Middleware and wiring
- [ ] `internal/platform/httpserver/middleware/require_auth.go`: cookie or bearer → user in context; 401.
- [ ] Replace `devUserID` in `cmd/api/main.go` with the user from context (quest handler's `UserID` func).
- [ ] CSRF: `http.CrossOriginProtection` with web + Tauri origins trusted.
- [ ] CORS for the web origin (go-chi/cors).
- [ ] Login protection: httprate per IP + per-account backoff (ADR 0008 §3), checked before hashing.
- [ ] Seed admin from env (`ADMIN_USERNAME`, `ADMIN_PASSWORD`), idempotent.

## 8. Tests that must exist (structure §13)
- [ ] Unapproved user cannot log in (403 `pending_approval`).
- [ ] 4th login revokes the oldest session.
- [ ] User A cannot read user B's data.
- [ ] Wrong password and unknown user give the same 401 (no user enumeration).
- [ ] Passwords and tokens never appear in logs.
