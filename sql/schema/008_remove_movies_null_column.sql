-- +goose up
ALTER TABLE movies
ALTER COLUMN release_date SET NOT NULL,
ALTER COLUMN poster_path SET NOT NULL,
ALTER COLUMN created_at SET NOT NULL;

-- +goose down
ALTER TABLE movies
ALTER COLUMN release_date DROP NOT NULL,
ALTER COLUMN poster_path DROP NOT NULL,
ALTER COLUMN created_at DROP NOT NULL;
