package ports

// TODO(auth): interfaces the auth use cases need. Adapters implement them.
//
//   type UserRepository interface {
//       CreateWithProfile(ctx, domain.User, domain.Profile) (domain.User, domain.Profile, error) // one tx
//       GetByUsername(ctx, username string) (domain.User, error)
//       GetMe(ctx, userID uuid.UUID) (domain.User, domain.Profile, error)
//       UpdateSettings(ctx, userID uuid.UUID, displayName, timezone string) (domain.Profile, error)
//       UpdatePasswordHash(ctx, userID uuid.UUID, hash string) error
//       ListPending(ctx) ([]domain.User, error)
//       Approve(ctx, userID uuid.UUID) error
//   }
//   type SessionRepository interface {
//       Create(ctx, domain.Session) error
//       GetByTokenHash(ctx, hash []byte) (domain.Session, error)
//       ListActive(ctx, userID uuid.UUID) ([]domain.Session, error)
//       Revoke(ctx, id uuid.UUID, reason string) error
//   }
//   type PasswordHasher interface {
//       Hash(password string) (string, error)
//       Verify(password, phc string) (ok bool, needsRehash bool, err error)
//   }
//   type TokenGenerator interface { New() (token string, hash []byte, err error) } // crypto/rand, 32 bytes
