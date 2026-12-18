package app

// TODO(auth): use case "login". One use case per file: load -> rule -> save -> (emit event).
// Copy the shape of internal/quest/app/create_quest.go (a struct holding ports, an Execute method).
//
// Steps:
//   1. Login protection first (IP rate limit in middleware; per-account backoff here), before hashing.
//   2. GetByUsername; if not found, still run a dummy Verify so timing does not reveal the user.
//   3. Verify password; on failure return ErrInvalidCredentials (and record the failure for backoff).
//   4. user.CanLogIn() -> ErrPendingApproval when not approved.
//   5. If needsRehash, hash again and UpdatePasswordHash.
//   6. Revoke sessions beyond MaxActiveSessions-1 (oldest first), create the new session, return the raw token.
