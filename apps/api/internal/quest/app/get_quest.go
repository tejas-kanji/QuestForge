package app

import (
	"context"
	"fmt"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
	"github.com/LordTejas/questforge/apps/api/internal/quest/ports"
)

// GetQuest is the use case "get one quest of the current user".
type GetQuest struct {
	Repo ports.Repository
}

// Execute returns the quest or domain.ErrNotFound.
func (uc GetQuest) Execute(ctx context.Context, userID, id uuid.UUID) (domain.Quest, error) {
	q, err := uc.Repo.Get(ctx, userID, id)
	if err != nil {
		return domain.Quest{}, fmt.Errorf("get quest: %w", err)
	}
	return q, nil
}
