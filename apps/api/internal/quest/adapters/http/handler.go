// Package http maps the generated StrictServerInterface onto the quest use cases.
// It only translates: decode, call the use case, map errors and DTOs.
package http

import (
	"context"
	"errors"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/api"
	"github.com/LordTejas/questforge/apps/api/internal/platform/httpserver"
	"github.com/LordTejas/questforge/apps/api/internal/quest/app"
	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
)

// Handler implements the quest operations of api.StrictServerInterface.
type Handler struct {
	Create app.CreateQuest
	Get    app.GetQuest
	// UserID returns the id of the current user. A fixed dev user for now; the
	// auth feature will replace it with the session lookup.
	UserID func(ctx context.Context) uuid.UUID
}

// CreateQuest implements POST /v1/quests.
func (h Handler) CreateQuest(ctx context.Context, req api.CreateQuestRequestObject) (api.CreateQuestResponseObject, error) {
	if req.Body == nil {
		return badRequest(ctx, "body", "is required"), nil
	}
	var desc string
	if req.Body.Description != nil {
		desc = *req.Body.Description
	}
	q, err := h.Create.Execute(ctx, app.CreateQuestInput{
		UserID:      h.UserID(ctx),
		Title:       req.Body.Title,
		Description: desc,
		Lane:        domain.Lane(req.Body.Lane),
	})
	var ve *domain.ValidationError
	if errors.As(err, &ve) {
		return badRequest(ctx, ve.Field, ve.Reason), nil
	}
	if err != nil {
		return nil, err
	}
	return api.CreateQuest201JSONResponse(toDTO(q)), nil
}

// GetQuest implements GET /v1/quests/{id}.
func (h Handler) GetQuest(ctx context.Context, req api.GetQuestRequestObject) (api.GetQuestResponseObject, error) {
	q, err := h.Get.Execute(ctx, h.UserID(ctx), req.Id)
	if errors.Is(err, domain.ErrNotFound) {
		return api.GetQuest404JSONResponse{NotFoundJSONResponse: api.NotFoundJSONResponse{
			Code: "not_found", Message: "quest not found", RequestId: httpserver.RequestID(ctx),
		}}, nil
	}
	if err != nil {
		return nil, err
	}
	return api.GetQuest200JSONResponse(toDTO(q)), nil
}

func badRequest(ctx context.Context, field, reason string) api.CreateQuest400JSONResponse {
	return api.CreateQuest400JSONResponse{BadRequestJSONResponse: api.BadRequestJSONResponse{
		Code: "validation_failed", Message: field + ": " + reason, RequestId: httpserver.RequestID(ctx),
	}}
}

func toDTO(q domain.Quest) api.Quest {
	dto := api.Quest{
		Id:        q.ID,
		Title:     q.Title,
		Lane:      api.Lane(q.Lane),
		Status:    q.Status,
		CreatedAt: q.CreatedAt,
		UpdatedAt: q.UpdatedAt,
	}
	if q.Description != "" {
		d := q.Description
		dto.Description = &d
	}
	return dto
}
