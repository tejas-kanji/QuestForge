package app

// TODO(auth): use case "approve_user". One use case per file: load -> rule -> save -> (emit event).
// Copy the shape of internal/quest/app/create_quest.go (a struct holding ports, an Execute method).
//
// Steps: caller must be role admin (check in the use case, not only in middleware); Approve(userID).
// Also: seed an admin from env at startup (ADMIN_USERNAME / ADMIN_PASSWORD), idempotent.
