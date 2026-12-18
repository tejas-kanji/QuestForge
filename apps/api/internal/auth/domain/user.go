package domain

// TODO(auth): User entity. Copy the shape of internal/quest/domain/quest.go.
//
//   type Role string  // "user" | "admin"
//   type User struct {
//       ID           uuid.UUID
//       Username     string     // lowercase, ^[a-z0-9_]{3,30}$
//       PasswordHash string     // PHC string; never log, never return in a DTO
//       Role         Role
//       IsAuthorized bool       // false until an admin approves
//       CreatedAt, UpdatedAt time.Time
//   }
//
// TODO: func NormalizeUsername(s string) string     -> strings.ToLower(strings.TrimSpace(s))
// TODO: func ValidateUsername(s string) error        -> regexp ^[a-z0-9_]{3,30}$, return *ValidationError
// TODO: func ValidatePassword(s string) error        -> length 12..128 (decide); no other composition rules
// TODO: func (u User) CanLogIn() error               -> ErrPendingApproval when !IsAuthorized
// TODO: user_test.go with table-driven cases for each rule.
