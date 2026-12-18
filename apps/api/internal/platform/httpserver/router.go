// Package httpserver holds the HTTP server wiring: router, error mapping and
// middleware (ADR 0008).
package httpserver

import (
	"log/slog"
	"net/http"
	"net/netip"
	"time"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"

	"github.com/LordTejas/questforge/apps/api/internal/api"
	"github.com/LordTejas/questforge/apps/api/internal/platform/httpserver/middleware"
)

const (
	// RequestTimeout is the per-request deadline.
	RequestTimeout = 15 * time.Second
	// MaxBodyBytes is the global request body limit.
	MaxBodyBytes = 256 << 10
	// MaxHeaderBytes caps request headers.
	MaxHeaderBytes = 64 << 10
)

// Options configures the router.
type Options struct {
	// TrustedProxies are the networks allowed to set X-Forwarded-For / X-Real-IP.
	TrustedProxies []netip.Prefix
}

// NewRouter builds the chi router with the middleware stack and mounts the
// generated server. Order, outermost first: RequestID, RealIP, Recoverer,
// request logger, Timeout, body limit, Compress.
func NewRouter(h api.StrictServerInterface, log *slog.Logger, opts Options) http.Handler {
	r := chi.NewRouter()
	r.Use(
		chimw.RequestID,
		middleware.RealIP(opts.TrustedProxies),
		middleware.Recoverer(log, func(w http.ResponseWriter, r *http.Request) {
			WriteError(w, r, http.StatusInternalServerError, "internal_error", "something went wrong")
		}),
		middleware.RequestLogger(log),
		chimw.Timeout(RequestTimeout),
		middleware.BodyLimit(MaxBodyBytes, func(w http.ResponseWriter, r *http.Request) {
			WriteError(w, r, http.StatusRequestEntityTooLarge, "payload_too_large", "request body is too large")
		}),
		chimw.Compress(5, "application/json", "text/plain"),
	)
	r.NotFound(func(w http.ResponseWriter, r *http.Request) {
		WriteError(w, r, http.StatusNotFound, "not_found", "no such route")
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, r *http.Request) {
		WriteError(w, r, http.StatusMethodNotAllowed, "method_not_allowed", "method not allowed")
	})

	strict := api.NewStrictHandlerWithOptions(h, nil, api.StrictHTTPServerOptions{
		RequestErrorHandlerFunc:  requestError,
		ResponseErrorHandlerFunc: responseError,
	})
	return api.HandlerWithOptions(strict, api.ChiServerOptions{
		BaseRouter:       r,
		ErrorHandlerFunc: requestError,
	})
}
