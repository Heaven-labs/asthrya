package db

import (
	"context"
	"fmt"
)

type User struct {
	ID           string
	Email        string
	Name         string
	PasswordHash string
	AuthProvider string
	Tier         string
	BirthDate    string // "YYYY-MM-DD", empty if not set
	BirthTime    string // "HH:MM", empty if not set
	BirthPlace   string // city name, empty if not set
}

// IsOnboarded returns true if the user has provided birth data.
func (u *User) IsOnboarded() bool {
	return u.BirthDate != ""
}

func (p *Pool) CreateUser(ctx context.Context, email, name, passwordHash string) (*User, error) {
	row := p.QueryRow(ctx, `
		INSERT INTO users (email, name, password_hash, auth_provider, tier)
		VALUES ($1, $2, $3, 'email', 'free')
		RETURNING id, email, name, password_hash, auth_provider, tier,
		          COALESCE(birth_date::text, ''),
		          COALESCE(birth_time::text, ''),
		          COALESCE(birth_place, '')
	`, email, name, passwordHash)

	return scanUser(row)
}

func (p *Pool) GetUserByEmail(ctx context.Context, email string) (*User, error) {
	row := p.QueryRow(ctx, `
		SELECT id, email, name, password_hash, auth_provider, tier,
		       COALESCE(birth_date::text, ''),
		       COALESCE(birth_time::text, ''),
		       COALESCE(birth_place, '')
		FROM users WHERE email = $1
	`, email)

	return scanUser(row)
}

func (p *Pool) GetUserByID(ctx context.Context, id string) (*User, error) {
	row := p.QueryRow(ctx, `
		SELECT id, email, name, password_hash, auth_provider, tier,
		       COALESCE(birth_date::text, ''),
		       COALESCE(birth_time::text, ''),
		       COALESCE(birth_place, '')
		FROM users WHERE id = $1
	`, id)

	return scanUser(row)
}

// UpdateBirthData saves the user's birth info after onboarding.
// NULLIF converts empty string → NULL so Postgres stores it properly.
func (p *Pool) UpdateBirthData(ctx context.Context, id, birthDate, birthTime, birthPlace string) (*User, error) {
	row := p.QueryRow(ctx, `
		UPDATE users
		SET birth_date  = NULLIF($2, '')::date,
		    birth_time  = NULLIF($3, '')::time,
		    birth_place = NULLIF($4, ''),
		    updated_at  = NOW()
		WHERE id = $1
		RETURNING id, email, name, password_hash, auth_provider, tier,
		          COALESCE(birth_date::text, ''),
		          COALESCE(birth_time::text, ''),
		          COALESCE(birth_place, '')
	`, id, birthDate, birthTime, birthPlace)

	return scanUser(row)
}

// scanUser reads a database row into a User struct.
// Centralised here so every query uses the same field order.
func scanUser(row interface{ Scan(...any) error }) (*User, error) {
	var u User
	err := row.Scan(
		&u.ID, &u.Email, &u.Name, &u.PasswordHash,
		&u.AuthProvider, &u.Tier,
		&u.BirthDate, &u.BirthTime, &u.BirthPlace,
	)
	if err != nil {
		return nil, fmt.Errorf("scanning user: %w", err)
	}
	return &u, nil
}
