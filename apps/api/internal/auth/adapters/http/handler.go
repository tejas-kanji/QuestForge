package http

// TODO(auth): implement the auth operations of api.StrictServerInterface (after the
// contract has them and `just gen` ran), then embed this Handler in apiServer in cmd/api/main.go.
// Copy internal/quest/adapters/http/handler.go:
//   - map domain errors to the generated 400/401/403/409 responses with httpserver.RequestID(ctx)
//   - login sets the cookie: HttpOnly, Secure, SameSite=Lax, Path=/; desktop gets the token in the body
//     (strict handlers set headers through a custom response type or a StrictMiddlewareFunc)
//   - never put password_hash or token_hash in a DTO
// TODO: handler_test.go with an in-memory repo (see quest's handler_test.go).
