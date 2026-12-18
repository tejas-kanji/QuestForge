package postgres

// TODO(auth): implement ports.UserRepository and ports.SessionRepository with the
// sqlc queries from db/queries/auth.sql (after it exists and `just gen` ran).
// Copy internal/quest/adapters/postgres/repo.go:
//   - map pgx.ErrNoRows -> domain.ErrNotFound
//   - map unique violation on users.username (pgconn.PgError Code "23505") -> domain.ErrUsernameTaken
//   - CreateWithProfile runs both inserts in one transaction (pool.Begin / tx.Commit)
// TODO: repo_integration_test.go gated on TEST_DATABASE_URL, like the quest one.
