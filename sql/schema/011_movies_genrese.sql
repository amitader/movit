-- +goose Up
ALTER TABLE movies
ADD COLUMN genres TEXT;

-- +goose Down
ALTER TABLE movies
DROP COLUMN genres;