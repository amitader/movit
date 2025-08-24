-- +goose Up
ALTER TABLE movies
ADD COLUMN score REAL NOT NULL DEFAULT 0.0;

-- +goose Down
ALTER TABLE movies
DROP COLUMN score;