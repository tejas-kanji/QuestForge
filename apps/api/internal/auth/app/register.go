package app

// TODO(auth): use case "register". One use case per file: load -> rule -> save -> (emit event).
// Copy the shape of internal/quest/app/create_quest.go (a struct holding ports, an Execute method).
//
// Steps:
//   1. NormalizeUsername, ValidateUsername, ValidatePassword, NewProfile (domain).
//   2. Hash the password (ports.PasswordHasher).
//   3. Save user + profile in ONE transaction (UserRepository.CreateWithProfile).
//   4. Map a unique-violation to domain.ErrUsernameTaken.
//   5. Return the user; it is NOT authorized yet -> frontend shows /pending.
