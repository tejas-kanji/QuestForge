package domain

// TODO(auth): Session entity and rules.
//
//   type Client string // "web" | "desktop"
//   type Session struct {
//       ID, UserID   uuid.UUID
//       TokenHash    []byte    // sha256(token); the raw token only lives in the cookie / keychain
//       Client       Client
//       CreatedAt, LastSeenAt, ExpiresAt time.Time
//       RevokedAt    *time.Time
//   }
//
// TODO: const MaxActiveSessions = 3
// TODO: const IdleTimeout, AbsoluteTimeout (decide, e.g. 7 days idle / 30 days absolute)
// TODO: func (s Session) Active(now time.Time) bool   -> not revoked, not past idle or absolute expiry
// TODO: func SessionsToRevoke(active []Session) []Session -> oldest beyond MaxActiveSessions-1 before a new login
// Use a clock passed in (now time.Time), never time.Now(), so tests are deterministic.
