-- +goose Up
CREATE TABLE quests (
    id          uuid PRIMARY KEY,
    user_id     uuid NOT NULL,
    title       text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
    description text CHECK (char_length(description) <= 20000),
    lane        text NOT NULL CHECK (lane IN ('timed', 'quick', 'main', 'side')),
    status      text NOT NULL DEFAULT 'open',
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX quests_user_status_idx ON quests (user_id, status);

-- +goose Down
DROP TABLE quests;
