package db

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Pool wraps pgxpool so we can attach our own query methods later.
// Right now it just holds the connection pool.
type Pool struct {
	*pgxpool.Pool
}

// Connect creates a connection pool to PostgreSQL.
//
// Why a pool and not a single connection?
// Our HTTP server handles many requests concurrently. A single connection
// can only do one thing at a time. A pool keeps several connections open
// and hands them out to goroutines as needed — then takes them back when done.
//
// We also Ping() immediately so the server refuses to start if the DB
// is unreachable. Fail fast > silently fail on the first real request.
func Connect(ctx context.Context, databaseURL string) (*Pool, error) {
	pool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		return nil, fmt.Errorf("creating connection pool: %w", err)
	}

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("pinging database: %w", err)
	}

	return &Pool{pool}, nil
}
