package httpserver

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	chimw "github.com/go-chi/chi/v5/middleware"

	"github.com/LordTejas/questforge/apps/api/internal/api"
)

// RequestID returns the request ID set by the RequestID middleware, for adapters
// that build error bodies themselves.
func RequestID(ctx context.Context) string { return chimw.GetReqID(ctx) }

// WriteError writes the shared error shape {code, message, request_id}.
func WriteError(w http.ResponseWriter, r *http.Request, status int, code, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(api.Error{
		Code:      code,
		Message:   message,
		RequestId: chimw.GetReqID(r.Context()),
	})
}

// requestError maps errors found while decoding a request (bad JSON, bad path
// parameter, body over the limit) to the shared error shape.
func requestError(w http.ResponseWriter, r *http.Request, err error) {
	var tooLarge *http.MaxBytesError
	if errors.As(err, &tooLarge) {
		WriteError(w, r, http.StatusRequestEntityTooLarge, "payload_too_large", "request body is too large")
		return
	}
	WriteError(w, r, http.StatusBadRequest, "bad_request", "malformed request")
}

// responseError handles an error a use case returned that its adapter did not
// map. The cause is not sent to the client.
func responseError(w http.ResponseWriter, r *http.Request, _ error) {
	WriteError(w, r, http.StatusInternalServerError, "internal_error", "something went wrong")
}
