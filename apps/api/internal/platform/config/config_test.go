package config

import (
	"log/slog"
	"strings"
	"testing"
)

func lookupFrom(m map[string]string) func(string) (string, bool) {
	return func(k string) (string, bool) { v, ok := m[k]; return v, ok }
}

func TestFromLookup(t *testing.T) {
	tests := []struct {
		name    string
		env     map[string]string
		want    func(Config) bool
		wantErr bool
	}{
		{"defaults", map[string]string{}, func(c Config) bool {
			return c.Port == "8080" && c.LogLevel == slog.LevelInfo && c.DatabaseURL == defaultDatabaseURL && len(c.TrustedProxies) == 0
		}, false},
		{"overrides", map[string]string{"API_PORT": "9000", "LOG_LEVEL": "debug", "DATABASE_URL": "postgres://x"}, func(c Config) bool {
			return c.Port == "9000" && c.LogLevel == slog.LevelDebug && c.DatabaseURL == "postgres://x"
		}, false},
		{"trusted proxies", map[string]string{"TRUSTED_PROXIES": "10.0.0.0/8, 192.168.1.0/24"}, func(c Config) bool {
			return len(c.TrustedProxies) == 2
		}, false},
		{"bad level", map[string]string{"LOG_LEVEL": "loud"}, nil, true},
		{"bad proxy", map[string]string{"TRUSTED_PROXIES": "not-a-cidr"}, nil, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := FromLookup(lookupFrom(tt.env))
			if (err != nil) != tt.wantErr {
				t.Fatalf("err = %v, wantErr %v", err, tt.wantErr)
			}
			if err == nil && !tt.want(got) {
				t.Fatalf("unexpected config: %+v", got)
			}
		})
	}
}

func TestParseDotEnv(t *testing.T) {
	in := "# comment\n\nAPI_PORT=9000\nexport LOG_LEVEL=\"debug\"\nDATABASE_URL='postgres://u:p@h/db?x=1'\nNOEQUALS\n"
	got, err := ParseDotEnv(strings.NewReader(in))
	if err != nil {
		t.Fatal(err)
	}
	want := map[string]string{"API_PORT": "9000", "LOG_LEVEL": "debug", "DATABASE_URL": "postgres://u:p@h/db?x=1"}
	if len(got) != len(want) {
		t.Fatalf("got %v, want %v", got, want)
	}
	for k, v := range want {
		if got[k] != v {
			t.Errorf("%s = %q, want %q", k, got[k], v)
		}
	}
}
