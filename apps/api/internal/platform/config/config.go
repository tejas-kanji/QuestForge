// Package config loads settings from the environment, with a .env file as a
// development convenience. Real environment variables always win.
package config

import (
	"bufio"
	"fmt"
	"io"
	"log/slog"
	"net/netip"
	"os"
	"path/filepath"
	"strings"
)

// Config is the typed settings of the api process.
type Config struct {
	// Port is the TCP port the HTTP server listens on (API_PORT, default 8080).
	Port string
	// DatabaseURL is the Postgres connection string (DATABASE_URL). It is a secret: never log it.
	DatabaseURL string
	// LogLevel is the minimum slog level (LOG_LEVEL: debug, info, warn, error; default info).
	LogLevel slog.Level
	// TrustedProxies are the networks whose X-Forwarded-For / X-Real-IP headers are
	// believed (TRUSTED_PROXIES, comma-separated CIDRs; default none).
	TrustedProxies []netip.Prefix
}

const defaultDatabaseURL = "postgres://questforge:questforge@localhost:5432/questforge?sslmode=disable"

// Load reads a .env file (found in the working directory or up to three parents)
// into the process environment without overriding variables that are already
// set, then builds the Config from the environment.
func Load() (Config, error) {
	if path, ok := findDotEnv(); ok {
		if err := applyDotEnv(path); err != nil {
			return Config{}, err
		}
	}
	return FromLookup(os.LookupEnv)
}

// FromLookup builds a Config from any lookup function (os.LookupEnv in production).
func FromLookup(lookup func(string) (string, bool)) (Config, error) {
	get := func(key, def string) string {
		if v, ok := lookup(key); ok && strings.TrimSpace(v) != "" {
			return strings.TrimSpace(v)
		}
		return def
	}
	cfg := Config{
		Port:        get("API_PORT", "8080"),
		DatabaseURL: get("DATABASE_URL", defaultDatabaseURL),
	}
	if err := cfg.LogLevel.UnmarshalText([]byte(get("LOG_LEVEL", "info"))); err != nil {
		return Config{}, fmt.Errorf("config: invalid LOG_LEVEL: %w", err)
	}
	for _, part := range strings.Split(get("TRUSTED_PROXIES", ""), ",") {
		part = strings.TrimSpace(part)
		if part == "" {
			continue
		}
		prefix, err := netip.ParsePrefix(part)
		if err != nil {
			return Config{}, fmt.Errorf("config: invalid TRUSTED_PROXIES entry %q: %w", part, err)
		}
		cfg.TrustedProxies = append(cfg.TrustedProxies, prefix)
	}
	return cfg, nil
}

// ParseDotEnv parses KEY=VALUE lines. Blank lines and lines starting with # are
// ignored; an optional "export " prefix and matching single or double quotes
// around the value are removed.
func ParseDotEnv(r io.Reader) (map[string]string, error) {
	out := map[string]string{}
	sc := bufio.NewScanner(r)
	for sc.Scan() {
		line := strings.TrimSpace(sc.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		line = strings.TrimSpace(strings.TrimPrefix(line, "export "))
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		value = strings.TrimSpace(value)
		if len(value) >= 2 && (value[0] == '"' || value[0] == '\'') && value[len(value)-1] == value[0] {
			value = value[1 : len(value)-1]
		}
		out[strings.TrimSpace(key)] = value
	}
	return out, sc.Err()
}

func findDotEnv() (string, bool) {
	dir, err := os.Getwd()
	if err != nil {
		return "", false
	}
	for i := 0; i < 4; i++ {
		path := filepath.Join(dir, ".env")
		if st, err := os.Stat(path); err == nil && !st.IsDir() {
			return path, true
		}
		dir = filepath.Dir(dir)
	}
	return "", false
}

func applyDotEnv(path string) error {
	f, err := os.Open(path)
	if err != nil {
		return fmt.Errorf("config: open .env: %w", err)
	}
	defer f.Close()
	values, err := ParseDotEnv(f)
	if err != nil {
		return fmt.Errorf("config: read .env: %w", err)
	}
	for k, v := range values {
		if _, set := os.LookupEnv(k); !set {
			if err := os.Setenv(k, v); err != nil {
				return fmt.Errorf("config: set %s: %w", k, err)
			}
		}
	}
	return nil
}
