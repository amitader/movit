-- +goose up
CREATE TABLE movies (
    id BIGINT PRIMARY KEY,
    title TEXT NOT NULL,
    release_date DATE,
    poster_path TEXT,
    created_at TIMESTAMP
);

-- +goose down
DROP TABLE movies;