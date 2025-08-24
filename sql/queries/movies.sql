-- name: AddMovie :one
INSERT INTO movies (id, title, release_date, created_at, updated_at, poster_path, genres, score)
VALUES (
    $1,
    $2,
    $3,
    NOW(),
    NOW(),
    $4,
    $5,
    $6
)
RETURNING *;

-- name: GetMovie :one
SELECT * FROM movies WHERE id = $1;
