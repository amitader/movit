-- +goose Up
UPDATE movies
SET genres = 'Unknown'
WHERE genres IS NULL;

ALTER TABLE movies ALTER COLUMN genres SET DEFAULT 'Unknown';
ALTER TABLE movies ALTER COLUMN genres SET NOT NULL;


-- +goose Down
ALTER TABLE movies ALTER COLUMN genres DROP DEFAULT;
ALTER TABLE movies ALTER COLUMN genres DROP NOT NULL;