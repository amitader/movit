-- +goose Up
ALTER TABLE movies
ADD COLUMN updated_at TIMESTAMP NOT NULL;

-- +goose Down
ALTER TABLE movies
DROP COLUMN updated_at;