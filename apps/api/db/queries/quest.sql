-- name: CreateQuest :one
INSERT INTO quests (id, user_id, title, description, lane)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: GetQuest :one
SELECT * FROM quests WHERE id = $1 AND user_id = $2;
