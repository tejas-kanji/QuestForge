package app

// TODO(auth): use case "update_settings". One use case per file: load -> rule -> save -> (emit event).
// Copy the shape of internal/quest/app/create_quest.go (a struct holding ports, an Execute method).
//
// Steps: validate display name and timezone (domain.NewProfile rules), then UpdateSettings.
