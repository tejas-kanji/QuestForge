package httpapi

import (
	"net/http"
)

// NewRouter returns the HTTP routes of the API. Only /healthz exists so far
// (B02d); /readyz with a database check is B03b.
func NewRouter() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", healthz)
	return mux
}

func healthz(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	_, _ = w.Write([]byte(`{"status":"ok"}` + "\n"))
}
