package httpserver

import (
	"bytes"
	"compress/gzip"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/LordTejas/questforge/apps/api/internal/api"
)

// stub implements the whole generated interface; unused operations panic to
// exercise the Recoverer.
type stub struct{ Health }

func (stub) CreateQuest(context.Context, api.CreateQuestRequestObject) (api.CreateQuestResponseObject, error) {
	panic("boom")
}
func (stub) GetQuest(context.Context, api.GetQuestRequestObject) (api.GetQuestResponseObject, error) {
	return api.GetQuest200JSONResponse{Title: strings.Repeat("a", 2000)}, nil
}

func newTestRouter() http.Handler {
	return NewRouter(stub{}, slog.New(slog.NewTextHandler(io.Discard, nil)), Options{})
}

func decodeError(t *testing.T, body io.Reader) api.Error {
	t.Helper()
	var e api.Error
	if err := json.NewDecoder(body).Decode(&e); err != nil {
		t.Fatalf("decode error body: %v", err)
	}
	return e
}

func TestHealthzPassesThroughMiddleware(t *testing.T) {
	rec := httptest.NewRecorder()
	newTestRouter().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d", rec.Code)
	}
	if got := strings.TrimSpace(rec.Body.String()); got != `{"status":"ok"}` {
		t.Fatalf("body = %q", got)
	}
}

func TestErrorShapes(t *testing.T) {
	tests := []struct {
		name       string
		req        *http.Request
		wantStatus int
		wantCode   string
	}{
		{"unknown route", httptest.NewRequest(http.MethodGet, "/nope", nil), 404, "not_found"},
		{"wrong method", httptest.NewRequest(http.MethodPost, "/healthz", nil), 405, "method_not_allowed"},
		{"bad path parameter", httptest.NewRequest(http.MethodGet, "/v1/quests/not-a-uuid", nil), 400, "bad_request"},
		{"malformed json", httptest.NewRequest(http.MethodPost, "/v1/quests", strings.NewReader("{")), 400, "bad_request"},
		{"panic becomes 500", func() *http.Request {
			r := httptest.NewRequest(http.MethodPost, "/v1/quests", strings.NewReader(`{"title":"x","lane":"main"}`))
			r.Header.Set("Content-Type", "application/json")
			return r
		}(), 500, "internal_error"},
		{"body over 256KB by declared length", func() *http.Request {
			r := httptest.NewRequest(http.MethodPost, "/v1/quests", strings.NewReader(strings.Repeat("x", MaxBodyBytes+1)))
			r.Header.Set("Content-Type", "application/json")
			return r
		}(), 413, "payload_too_large"},
		{"body over 256KB without length", func() *http.Request {
			r := httptest.NewRequest(http.MethodPost, "/v1/quests", io.NopCloser(strings.NewReader(`{"title":"`+strings.Repeat("x", MaxBodyBytes+1)+`"}`)))
			r.ContentLength = -1
			r.Header.Set("Content-Type", "application/json")
			return r
		}(), 413, "payload_too_large"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			newTestRouter().ServeHTTP(rec, tt.req)
			if rec.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d (%s)", rec.Code, tt.wantStatus, rec.Body.String())
			}
			e := decodeError(t, rec.Body)
			if e.Code != tt.wantCode || e.RequestId == "" || e.Message == "" {
				t.Fatalf("error = %+v, want code %q with message and request_id", e, tt.wantCode)
			}
		})
	}
}

func TestCompressesLargeJSON(t *testing.T) {
	id := "11111111-1111-1111-1111-111111111111"
	req := httptest.NewRequest(http.MethodGet, "/v1/quests/"+id, nil)
	req.Header.Set("Accept-Encoding", "gzip")
	rec := httptest.NewRecorder()
	newTestRouter().ServeHTTP(rec, req)
	if rec.Header().Get("Content-Encoding") != "gzip" {
		t.Fatalf("not compressed: %v", rec.Header())
	}
	zr, err := gzip.NewReader(bytes.NewReader(rec.Body.Bytes()))
	if err != nil {
		t.Fatal(err)
	}
	if b, _ := io.ReadAll(zr); !strings.Contains(string(b), strings.Repeat("a", 2000)) {
		t.Fatal("decompressed body is wrong")
	}
}
