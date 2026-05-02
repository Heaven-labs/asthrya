-- Migration 001: Initial schema
-- Creates the three core tables for Asthrya MVP

-- uuid-ossp gives us uuid_generate_v4() to auto-generate unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────
CREATE TABLE users (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         TEXT        NOT NULL UNIQUE,
    name          TEXT        NOT NULL,
    password_hash TEXT,                          -- NULL for social auth (Apple/Google)
    auth_provider TEXT        NOT NULL DEFAULT 'email', -- 'email' | 'apple' | 'google'
    birth_date    DATE,
    birth_time    TIME,
    birth_place   TEXT,
    birth_coords  JSONB,                         -- { "lat": 28.6, "lng": 77.2 }
    preferences   JSONB       NOT NULL DEFAULT '{}',
    tier          TEXT        NOT NULL DEFAULT 'free', -- 'free' | 'premium'
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- READINGS
-- ─────────────────────────────────────────
CREATE TABLE readings (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type          TEXT        NOT NULL,           -- 'daily' | 'full' | 'compatibility'
    input_data    JSONB       NOT NULL DEFAULT '{}', -- birth info used for this reading
    astro_profile JSONB       NOT NULL DEFAULT '{}', -- computed planet positions
    num_profile   JSONB       NOT NULL DEFAULT '{}', -- computed numerology numbers
    matched_rules JSONB       NOT NULL DEFAULT '[]', -- which rules fired
    sections      JSONB       NOT NULL DEFAULT '[]', -- final reading sections
    full_text     TEXT,                           -- full reading as a single string
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- RULES
-- ─────────────────────────────────────────
-- Rules are also stored in YAML files (loaded at startup).
-- This table lets us track versions and toggle rules without redeploying.
CREATE TABLE rules (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    category        TEXT        NOT NULL,         -- 'astrology' | 'numerology'
    subcategory     TEXT        NOT NULL,         -- 'sun_sign' | 'life_path' | etc.
    conditions      JSONB       NOT NULL DEFAULT '{}',
    interpretations JSONB       NOT NULL DEFAULT '[]',
    weight          INTEGER     NOT NULL DEFAULT 1,
    active          BOOLEAN     NOT NULL DEFAULT TRUE,
    version         INTEGER     NOT NULL DEFAULT 1,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
-- Without indexes, queries scan every row. With indexes, Postgres jumps directly.
-- We index columns we'll frequently filter/sort by.
CREATE INDEX idx_readings_user_id    ON readings(user_id);
CREATE INDEX idx_readings_created_at ON readings(created_at DESC);
CREATE INDEX idx_rules_category      ON rules(category, subcategory);
CREATE INDEX idx_rules_active        ON rules(active) WHERE active = TRUE;
