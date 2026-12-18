package app

// TODO(auth): use case "get_me". One use case per file: load -> rule -> save -> (emit event).
// Copy the shape of internal/quest/app/create_quest.go (a struct holding ports, an Execute method).
//
// Steps: load user + profile by the session's user id. Never return password_hash.
