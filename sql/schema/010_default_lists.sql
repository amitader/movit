-- +goose Up
ALTER TABLE lists
ADD COLUMN is_default BOOLEAN NOT NULL DEFAULT FALSE;

-- +goose Down
ALTER TABLE lists
DROP COLUMN is_default;