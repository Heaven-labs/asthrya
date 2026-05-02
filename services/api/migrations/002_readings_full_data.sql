-- Migration 002: Add full_data column to readings
-- Stores the complete ReadingOutput JSON so we can return it without re-assembling.
-- We keep the existing astro_profile / num_profile / sections columns for querying.

ALTER TABLE readings ADD COLUMN IF NOT EXISTS full_data JSONB NOT NULL DEFAULT '{}';

-- Also make birth_date/birth_time/birth_place TEXT to match our Go types.
-- The original migration used DATE and TIME types, but we store ISO strings.
ALTER TABLE users ALTER COLUMN birth_date TYPE TEXT USING birth_date::TEXT;
ALTER TABLE users ALTER COLUMN birth_time TYPE TEXT USING birth_time::TEXT;
