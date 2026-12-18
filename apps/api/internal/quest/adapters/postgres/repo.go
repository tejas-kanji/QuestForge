// Package postgres implements the quest repository with sqlc-generated queries.
package postgres

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/LordTejas/questforge/apps/api/db/sqlc"
	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
)

// Repo implements ports.Repository on Postgres.
type Repo struct {
	q *sqlc.Queries
}

// New builds a Repo on a pool or transaction.
func New(db sqlc.DBTX) *Repo { return &Repo{q: sqlc.New(db)} }

// Create inserts the quest and returns the stored row.
func (r *Repo) Create(ctx context.Context, q domain.Quest) (domain.Quest, error) {
	row, err := r.q.CreateQuest(ctx, sqlc.CreateQuestParams{
		ID:          q.ID,
		UserID:      q.UserID,
		Title:       q.Title,
		Description: pgtype.Text{String: q.Description, Valid: q.Description != ""},
		Lane:        string(q.Lane),
	})
	if err != nil {
		return domain.Quest{}, fmt.Errorf("insert quest: %w", err)
	}
	return toDomain(row), nil
}

// Get returns the quest only if it belongs to userID.
func (r *Repo) Get(ctx context.Context, userID, id uuid.UUID) (domain.Quest, error) {
	row, err := r.q.GetQuest(ctx, sqlc.GetQuestParams{ID: id, UserID: userID})
	if errors.Is(err, pgx.ErrNoRows) {
		return domain.Quest{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.Quest{}, fmt.Errorf("select quest: %w", err)
	}
	return toDomain(row), nil
}

func toDomain(row sqlc.Quest) domain.Quest {
	return domain.Quest{
		ID:          row.ID,
		UserID:      row.UserID,
		Title:       row.Title,
		Description: row.Description.String,
		Lane:        domain.Lane(row.Lane),
		Status:      row.Status,
		CreatedAt:   row.CreatedAt.Time,
		UpdatedAt:   row.UpdatedAt.Time,
	}
}
