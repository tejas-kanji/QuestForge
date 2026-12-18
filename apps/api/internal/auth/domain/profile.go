package domain

// TODO(auth): Profile entity (one per user).
//
//   type Profile struct {
//       UserID        uuid.UUID
//       DisplayName   string   // 1..60 chars (match the migration CHECK and openapi maxLength)
//       Email         string   // optional
//       EmailVerified bool
//       Timezone      string   // IANA name, e.g. "Asia/Kolkata"
//       DeletedAt     *time.Time
//   }
//
// TODO: func NewProfile(userID uuid.UUID, displayName, timezone string) (Profile, error)
//       - trim display name, count runes (utf8.RuneCountInString), not bytes
//       - validate timezone with time.LoadLocation; reject "" and "Local"
// TODO: profile_test.go.
