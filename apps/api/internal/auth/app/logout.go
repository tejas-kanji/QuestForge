package app

// TODO(auth): use case "logout". One use case per file: load -> rule -> save -> (emit event).
// Copy the shape of internal/quest/app/create_quest.go (a struct holding ports, an Execute method).
//
// Steps: revoke the current session (reason "logout"); idempotent if already revoked.
