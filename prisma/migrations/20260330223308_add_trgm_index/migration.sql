CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS food_name_trgm_idx ON "Food" USING GIN (name gin_trgm_ops);
