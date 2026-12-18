package domain

import (
	"errors"
	"strings"
	"testing"

	"github.com/google/uuid"
)

func TestNew(t *testing.T) {
	id, user := uuid.New(), uuid.New()
	tests := []struct {
		name      string
		title     string
		desc      string
		lane      Lane
		wantField string // "" means valid
	}{
		{"valid", "Daily DSA", "five problems", LaneMain, ""},
		{"title is trimmed", "  Walk  ", "", LaneQuick, ""},
		{"title at limit", strings.Repeat("a", 120), "", LaneSide, ""},
		{"title counts characters not bytes", strings.Repeat("é", 120), "", LaneSide, ""},
		{"empty title", "   ", "", LaneMain, "title"},
		{"title too long", strings.Repeat("a", 121), "", LaneMain, "title"},
		{"description at limit", "t", strings.Repeat("d", 20000), LaneTimed, ""},
		{"description too long", "t", strings.Repeat("d", 20001), LaneTimed, "description"},
		{"unknown lane", "t", "", Lane("later"), "lane"},
		{"empty lane", "t", "", Lane(""), "lane"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			q, err := New(id, user, tt.title, tt.desc, tt.lane)
			if tt.wantField == "" {
				if err != nil {
					t.Fatalf("unexpected error: %v", err)
				}
				if q.Status != StatusOpen || q.ID != id || q.UserID != user || q.Title != strings.TrimSpace(tt.title) {
					t.Fatalf("unexpected quest: %+v", q)
				}
				return
			}
			var ve *ValidationError
			if !errors.As(err, &ve) || ve.Field != tt.wantField {
				t.Fatalf("err = %v, want validation error on %q", err, tt.wantField)
			}
		})
	}
}
