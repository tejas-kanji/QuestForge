package http_test

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	nethttp "net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/api"
	"github.com/LordTejas/questforge/apps/api/internal/platform/httpserver"
	questhttp "github.com/LordTejas/questforge/apps/api/internal/quest/adapters/http"
	"github.com/LordTejas/questforge/apps/api/internal/quest/app"
	"github.com/LordTejas/questforge/apps/api/internal/quest/domain"
)

// memRepo is an in-memory ports.Repository.
type memRepo struct {
	mu sync.Mutex
	m  map[uuid.UUID]domain.Quest
}

func (r *memRepo) Create(_ context.Context, q domain.Quest) (domain.Quest, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.m[q.ID] = q
	return q, nil
}

func (r *memRepo) Get(_ context.Context, userID, id uuid.UUID) (domain.Quest, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	q, ok := r.m[id]
	if !ok || q.UserID != userID {
		return domain.Quest{}, domain.ErrNotFound
	}
	return q, nil
}

type server struct {
	httpserver.Health
	questhttp.Handler
}

func newRouter(user uuid.UUID, repo *memRepo) nethttp.Handler {
	h := server{Handler: questhttp.Handler{
		Create: app.CreateQuest{Repo: repo},
		Get:    app.GetQuest{Repo: repo},
		UserID: func(context.Context) uuid.UUID { return user },
	}}
	return httpserver.NewRouter(h, slog.New(slog.NewTextHandler(io.Discard, nil)), httpserver.Options{})
}

func do(h nethttp.Handler, method, path, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func TestCreateThenGet(t *testing.T) {
	repo := &memRepo{m: map[uuid.UUID]domain.Quest{}}
	h := newRouter(uuid.New(), repo)

	rec := do(h, nethttp.MethodPost, "/v1/quests", `{"title":"Daily DSA","description":"5 problems","lane":"main"}`)
	if rec.Code != nethttp.StatusCreated {
		t.Fatalf("create status = %d: %s", rec.Code, rec.Body.String())
	}
	var created api.Quest
	if err := json.Unmarshal(rec.Body.Bytes(), &created); err != nil {
		t.Fatal(err)
	}
	if created.Title != "Daily DSA" || created.Lane != api.Main || created.Status != "open" || created.Description == nil || *created.Description != "5 problems" {
		t.Fatalf("unexpected quest: %+v", created)
	}

	rec = do(h, nethttp.MethodGet, "/v1/quests/"+created.Id.String(), "")
	if rec.Code != nethttp.StatusOK {
		t.Fatalf("get status = %d: %s", rec.Code, rec.Body.String())
	}
	var got api.Quest
	_ = json.Unmarshal(rec.Body.Bytes(), &got)
	if got.Id != created.Id || got.Title != created.Title {
		t.Fatalf("got %+v, want %+v", got, created)
	}
}

func TestCreateValidation(t *testing.T) {
	h := newRouter(uuid.New(), &memRepo{m: map[uuid.UUID]domain.Quest{}})
	tests := []struct{ name, body string }{
		{"empty title", `{"title":"  ","lane":"main"}`},
		{"title over 120", `{"title":"` + strings.Repeat("a", 121) + `","lane":"main"}`},
		{"description over 20000", `{"title":"t","description":"` + strings.Repeat("d", 20001) + `","lane":"main"}`},
		{"unknown lane", `{"title":"t","lane":"later"}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := do(h, nethttp.MethodPost, "/v1/quests", tt.body)
			if rec.Code != nethttp.StatusBadRequest {
				t.Fatalf("status = %d: %s", rec.Code, rec.Body.String())
			}
			var e api.Error
			_ = json.Unmarshal(rec.Body.Bytes(), &e)
			if e.Code != "validation_failed" || e.RequestId == "" {
				t.Fatalf("error = %+v", e)
			}
		})
	}
}

func TestGetOtherUsersQuestIsNotFound(t *testing.T) {
	repo := &memRepo{m: map[uuid.UUID]domain.Quest{}}
	owner, other := uuid.New(), uuid.New()

	rec := do(newRouter(owner, repo), nethttp.MethodPost, "/v1/quests", `{"title":"mine","lane":"side"}`)
	var created api.Quest
	_ = json.Unmarshal(rec.Body.Bytes(), &created)

	rec = do(newRouter(other, repo), nethttp.MethodGet, "/v1/quests/"+created.Id.String(), "")
	if rec.Code != nethttp.StatusNotFound {
		t.Fatalf("status = %d, want 404 (cross-user access must be denied)", rec.Code)
	}
	var e api.Error
	_ = json.Unmarshal(rec.Body.Bytes(), &e)
	if e.Code != "not_found" || e.RequestId == "" {
		t.Fatalf("error = %+v", e)
	}
}
