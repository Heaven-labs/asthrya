package service

import (
	"context"
	"fmt"
	"strings"

	"github.com/asthrya/api/internal/auth"
	"github.com/asthrya/api/internal/db"
	"golang.org/x/crypto/bcrypt"
)

// AuthService contains the business logic for registration and login.
// It sits between the HTTP handler (which deals with JSON) and the DB (which stores data).
type AuthService struct {
	db *db.Pool
}

func NewAuthService(db *db.Pool) *AuthService {
	return &AuthService{db: db}
}

// AuthResult is what we return after a successful register or login.
type AuthResult struct {
	User  *db.User
	Token string
}

// Register creates a new user account.
//
// Flow:
//  1. Normalize the email (lowercase, trim spaces)
//  2. Hash the password with bcrypt — we NEVER store the raw password
//  3. Save the user to the database
//  4. Create and return a JWT token
func (s *AuthService) Register(ctx context.Context, email, name, password string) (*AuthResult, error) {
	email = strings.ToLower(strings.TrimSpace(email))

	// bcrypt.DefaultCost = 10 rounds of hashing.
	// This makes it intentionally slow (~100ms) so brute-force attacks take years.
	// Even if someone steals your DB, they can't reverse the hash to get passwords.
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("hashing password: %w", err)
	}

	user, err := s.db.CreateUser(ctx, email, name, string(hash))
	if err != nil {
		return nil, fmt.Errorf("creating user: %w", err)
	}

	token, err := auth.CreateToken(user.ID)
	if err != nil {
		return nil, fmt.Errorf("creating token: %w", err)
	}

	return &AuthResult{User: user, Token: token}, nil
}

// Login verifies credentials and returns a JWT token.
//
// Flow:
//  1. Look up the user by email
//  2. Compare the provided password against the stored hash
//  3. If they match, create and return a JWT token
//
// Security note: if the email doesn't exist OR the password is wrong,
// we return the same error message. This prevents attackers from using
// the error to discover which emails are registered.
func (s *AuthService) Login(ctx context.Context, email, password string) (*AuthResult, error) {
	email = strings.ToLower(strings.TrimSpace(email))

	user, err := s.db.GetUserByEmail(ctx, email)
	if err != nil {
		// Don't say "email not found" — just say "invalid credentials"
		return nil, fmt.Errorf("invalid credentials")
	}

	// bcrypt.CompareHashAndPassword hashes the incoming password
	// and compares it to the stored hash. Returns nil if they match.
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
		return nil, fmt.Errorf("invalid credentials")
	}

	token, err := auth.CreateToken(user.ID)
	if err != nil {
		return nil, fmt.Errorf("creating token: %w", err)
	}

	return &AuthResult{User: user, Token: token}, nil
}
