package httpserver

import (
	"context"

	"github.com/LordTejas/questforge/apps/api/internal/api"
)

// Health implements the GetHealth operation of the generated server interface.
type Health struct{}

// GetHealth is the liveness probe: the process is up.
func (Health) GetHealth(context.Context, api.GetHealthRequestObject) (api.GetHealthResponseObject, error) {
	return api.GetHealth200JSONResponse{Status: "ok"}, nil
}
