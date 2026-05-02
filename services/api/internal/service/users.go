package service

import (
	"context"
	"fmt"

	"github.com/asthrya/api/internal/db"
)

type UserService struct {
	db *db.Pool
}

func NewUserService(db *db.Pool) *UserService {
	return &UserService{db: db}
}

func (s *UserService) GetMe(ctx context.Context, userID string) (*db.User, error) {
	user, err := s.db.GetUserByID(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("getting user: %w", err)
	}
	return user, nil
}

func (s *UserService) UpdateBirthData(ctx context.Context, userID, birthDate, birthTime, birthPlace string) (*db.User, error) {
	if birthDate == "" {
		return nil, fmt.Errorf("birth date is required")
	}
	user, err := s.db.UpdateBirthData(ctx, userID, birthDate, birthTime, birthPlace)
	if err != nil {
		return nil, fmt.Errorf("updating birth data: %w", err)
	}
	return user, nil
}
