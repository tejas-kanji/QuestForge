package middleware

// TODO(auth): RequireAuth middleware.
//   - read the session cookie (web) or "Authorization: Bearer <token>" (desktop)
//   - sha256 the token, load the session (through a small interface, not the auth package directly:
//     platform must not import features), check it is active, touch last_seen_at
//   - put the user id in the context (helper: UserFromContext(ctx) (uuid.UUID, bool))
//   - 401 {code:"unauthorized"} through the same error writer as the router
// Mount it on /v1 routes except /v1/auth/register and /v1/auth/login; /healthz stays public.
// Then replace devUserID in cmd/api/main.go with UserFromContext.
