// Command api is the HTTP server. It only wires things together: config, pool,
// adapters, router. Rules live in internal/<feature>/domain and app.
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/google/uuid"

	"github.com/LordTejas/questforge/apps/api/internal/platform/config"
	"github.com/LordTejas/questforge/apps/api/internal/platform/database"
	"github.com/LordTejas/questforge/apps/api/internal/platform/httpserver"
	"github.com/LordTejas/questforge/apps/api/internal/platform/logging"
	questhttp "github.com/LordTejas/questforge/apps/api/internal/quest/adapters/http"
	questpg "github.com/LordTejas/questforge/apps/api/internal/quest/adapters/postgres"
	questapp "github.com/LordTejas/questforge/apps/api/internal/quest/app"
)

// devUserID stands in for the logged-in user until the auth feature exists.
// TODO(auth): remove it; use middleware.UserFromContext once RequireAuth exists (internal/auth/TODO.md §7).
var devUserID = uuid.MustParse("00000000-0000-0000-0000-000000000001")

// apiServer joins the handlers of every feature into the one interface the
// generated router needs. Add new features here by embedding their handler.
type apiServer struct {
	httpserver.Health
	questhttp.Handler
	// TODO(auth): authhttp.Handler (after the auth operations are in the contract).
}

func main() {
	if err := run(); err != nil {
		slog.Error("api failed", "err", err)
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	log := logging.New(os.Stdout, cfg.LogLevel)
	slog.SetDefault(log)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := database.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	repo := questpg.New(pool)
	handlers := apiServer{
		Handler: questhttp.Handler{
			Create: questapp.CreateQuest{Repo: repo},
			Get:    questapp.GetQuest{Repo: repo},
			UserID: func(context.Context) uuid.UUID { return devUserID },
		},
	}

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           httpserver.NewRouter(handlers, log, httpserver.Options{TrustedProxies: cfg.TrustedProxies}),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    httpserver.MaxHeaderBytes,
	}

	errCh := make(chan error, 1)
	go func() { errCh <- srv.ListenAndServe() }()
	log.Info("api listening", "addr", srv.Addr)

	select {
	case err := <-errCh:
		if !errors.Is(err, http.ErrServerClosed) {
			return err
		}
	case <-ctx.Done():
		log.Info("api shutting down")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if err := srv.Shutdown(shutdownCtx); err != nil {
			_ = srv.Close()
			return err
		}
	}
	return nil
}
