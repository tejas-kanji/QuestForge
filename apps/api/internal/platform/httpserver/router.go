// Package httpserver holds the HTTP server wiring: router, error mapping and
// middleware (ADR 0008). Only /healthz exists so far.
package httpserver

import "net/http"

// NewRouter returns the HTTP routes of the API. /readyz with a database check
// is B03b; the middleware stack is B02f.
func NewRouter() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", healthz)
	return mux
}
