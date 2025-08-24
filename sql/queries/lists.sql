-- name: CreateList :one
INSERT INTO lists (id, name, created_at, updated_at, user_id)
VALUES (
    gen_random_uuid(),
    $1,
    NOW(),
    NOW(),
    $2
)
RETURNING *;

-- name: RemoveList :exec
DELETE FROM lists 
WHERE id = $1 AND user_id = $2 
    AND LOWER(name) NOT IN ('watchlist', 'seen');

-- name: GetUserLists :many
SELECT * FROM lists WHERE user_id = $1;

-- name: GetList :one
SELECT * FROM lists WHERE id = $1;

-- name: DeleteAllLists :exec
DELETE FROM lists;

-- name: ChangeListName :one
UPDATE lists
SET name = $1, updated_at = NOW()
WHERE id = $2 AND user_id = $3 AND LOWER(name) NOT IN ('watchlist', 'seen')
RETURNING *;

-- name: ListNameExists :one
SELECT 1 FROM lists
WHERE user_id = $1 AND name = $2 AND id != $3;

-- name: ChangeListDefaultStatus :one
UPDATE lists
SET is_default = TRUE 
WHERE id = $1
RETURNING *;