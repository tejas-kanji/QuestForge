package app

import (
	"context"
	"fmt"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
	"github.com/LordTejas/questforge/apps/api/internal/quest/ports"
)

// CreateQuest is the use case "create a quest": validate, then save.
type CreateQuest struct {
	Repo ports.Repository
}

// CreateQuestInput is what the caller provides. UserID comes from the session, never the request body.
type CreateQuestInput struct {
	UserID      uuid.UUID
	Title       string
	Description string
	Lane        domain.Lane
}

// Execute creates the quest.
func (uc CreateQuest) Execute(ctx context.Context, in CreateQuestInput) (domain.Quest, error) {
	q, err := domain.New(uuid.New(), in.UserID, in.Title, in.Description, in.Lane)
	if err != nil {
		return domain.Quest{}, err
	}
	saved, err := uc.Repo.Create(ctx, q)
	if err != nil {
		return domain.Quest{}, fmt.Errorf("create quest: %w", err)
	}
	return saved, nil
}
