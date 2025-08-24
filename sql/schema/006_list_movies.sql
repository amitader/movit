-- +goose up
CREATE TABLE list_movies (
    id UUID PRIMARY KEY,
    list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    movie_id BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
    added_at TIMESTAMP NOT NULL,
    UNIQUE(list_id, movie_id)
);

-- +goose down
DROP TABLE list_movies;