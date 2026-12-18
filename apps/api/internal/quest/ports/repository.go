package ports

import (
	"context"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
)

// Repository stores quests. Every method is scoped by user: a quest of another
// user is reported as domain.ErrNotFound.
type Repository interface {
	// Create stores q and returns it with the database-assigned timestamps.
	Create(ctx context.Context, q domain.Quest) (domain.Quest, error)
	// Get returns the quest with the given id owned by userID.
	Get(ctx context.Context, userID, id uuid.UUID) (domain.Quest, error)
}
