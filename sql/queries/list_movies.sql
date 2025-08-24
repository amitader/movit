-- name: AddMovieList :one
INSERT INTO list_movies (id, list_id, movie_id, added_at)
VALUES (
    gen_random_uuid(),
    $1,
    $2,
    NOW()
)
ON CONFLICT (list_id, movie_id) DO NOTHING
RETURNING *;

-- name: GetMovieOfUserList :many
SELECT m.*
FROM list_movies lm
JOIN movies m ON m.id = lm.movie_id
JOIN lists l ON l.id = lm.list_id
WHERE l.user_id = $1
  AND lm.list_id = $2;

-- name: DeleteMovieFromList :exec
DELETE FROM list_movies lm
USING lists l
WHERE lm.list_id = l.id
  AND lm.list_id = $1 
  AND lm.movie_id = $2
  AND l.user_id = $3;
  