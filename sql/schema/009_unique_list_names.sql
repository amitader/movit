-- +goose up
CREATE UNIQUE INDEX IF NOT EXISTS unique_user_list_name
ON lists(user_id, name);

-- +goose down
DROP INDEX unique_user_list_name