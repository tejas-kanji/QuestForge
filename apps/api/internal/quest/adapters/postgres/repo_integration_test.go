package postgres_test

import (
	"context"
	"errors"
	"os"
	"testing"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/platform/database"
	"github.com/LordTejas/questforge/apps/api/internal/quest/adapters/postgres"
	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
)

// Runs against a real, already migrated Postgres (`bun run dev` or
// `just db-migrate`). Set TEST_DATABASE_URL to enable it; without it the test is skipped.
func TestCreateThenGet(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set; skipping Postgres integration test")
	}
	ctx := context.Background()
	pool, err := database.NewPool(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	repo := postgres.New(pool)

	user, other := uuid.New(), uuid.New()
	t.Cleanup(func() { _, _ = pool.Exec(ctx, "DELETE FROM quests WHERE user_id = ANY($1)", []uuid.UUID{user, other}) })

	want, err := domain.New(uuid.New(), user, "Daily DSA", "5 problems", domain.LaneMain)
	if err != nil {
		t.Fatal(err)
	}
	created, err := repo.Create(ctx, want)
	if err != nil {
		t.Fatalf("create: %v", err)
	}
	if created.CreatedAt.IsZero() || created.UpdatedAt.IsZero() {
		t.Fatalf("timestamps not set: %+v", created)
	}

	got, err := repo.Get(ctx, user, want.ID)
	if err != nil {
		t.Fatalf("get: %v", err)
	}
	if got.ID != want.ID || got.Title != "Daily DSA" || got.Description != "5 problems" || got.Lane != domain.LaneMain || got.Status != "open" {
		t.Fatalf("got %+v", got)
	}

	// Another user must not see it.
	if _, err := repo.Get(ctx, other, want.ID); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("cross-user get err = %v, want ErrNotFound", err)
	}
	// Unknown id.
	if _, err := repo.Get(ctx, user, uuid.New()); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("unknown id err = %v, want ErrNotFound", err)
	}
}
