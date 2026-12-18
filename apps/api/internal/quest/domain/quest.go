package domain

import (
	"errors"
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/google/uuid"
)

// Limits shared with contracts/openapi.yaml and the database check constraints.
const (
	MaxTitleLength       = 120
	MaxDescriptionLength = 20000
)

// Lane is the board lane a quest belongs to.
type Lane string

// The four lanes of the mission board.
const (
	LaneTimed Lane = "timed"
	LaneQuick Lane = "quick"
	LaneMain  Lane = "main"
	LaneSide  Lane = "side"
)

// Valid reports whether l is a known lane.
func (l Lane) Valid() bool {
	switch l {
	case LaneTimed, LaneQuick, LaneMain, LaneSide:
		return true
	}
	return false
}

// StatusOpen is the status of a newly created quest.
const StatusOpen = "open"

// ErrNotFound is returned when a quest does not exist or belongs to another user.
var ErrNotFound = errors.New("quest not found")

// ValidationError says which field broke which rule.
type ValidationError struct {
	Field  string
	Reason string
}

func (e *ValidationError) Error() string { return fmt.Sprintf("invalid %s: %s", e.Field, e.Reason) }

// Quest is the plan: what to do and in which lane.
type Quest struct {
	ID          uuid.UUID
	UserID      uuid.UUID
	Title       string
	Description string
	Lane        Lane
	Status      string
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

// New validates the input and returns an open quest. Timestamps are set by the
// database when the quest is stored.
func New(id, userID uuid.UUID, title, description string, lane Lane) (Quest, error) {
	title = strings.TrimSpace(title)
	switch n := utf8.RuneCountInString(title); {
	case n == 0:
		return Quest{}, &ValidationError{"title", "must not be empty"}
	case n > MaxTitleLength:
		return Quest{}, &ValidationError{"title", fmt.Sprintf("must be at most %d characters", MaxTitleLength)}
	}
	if utf8.RuneCountInString(description) > MaxDescriptionLength {
		return Quest{}, &ValidationError{"description", fmt.Sprintf("must be at most %d characters", MaxDescriptionLength)}
	}
	if !lane.Valid() {
		return Quest{}, &ValidationError{"lane", "must be one of timed, quick, main, side"}
	}
	return Quest{ID: id, UserID: userID, Title: title, Description: description, Lane: lane, Status: StatusOpen}, nil
}
