package handler

import (
	"encoding/json"
	"log/slog"
	"net/http"

	"github.com/asthrya/api/internal/auth"
	"github.com/asthrya/api/internal/db"
	"github.com/asthrya/api/internal/service"
)

type UserHandler struct {
	svc      *service.UserService
	database *db.Pool
}

func NewUserHandler(svc *service.UserService, database *db.Pool) *UserHandler {
	return &UserHandler{svc: svc, database: database}
}

// GetMe handles GET /api/v1/users/me
func (h *UserHandler) GetMe(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	user, err := h.svc.GetMe(r.Context(), userID)
	if err != nil {
		slog.Error("get me failed", "error", err)
		writeError(w, "user not found", http.StatusNotFound)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data": map[string]any{
			"id":          user.ID,
			"email":       user.Email,
			"name":        user.Name,
			"tier":        user.Tier,
			"birth_date":  user.BirthDate,
			"birth_time":  user.BirthTime,
			"birth_place": user.BirthPlace,
			"is_onboarded": user.IsOnboarded(),
		},
	})
}

// GetStreak handles GET /api/v1/users/streak
// Returns the number of consecutive days the user has at least one reading.
func (h *UserHandler) GetStreak(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	streak, err := h.database.GetStreak(r.Context(), userID)
	if err != nil {
		slog.Error("get streak failed", "error", err)
		writeError(w, "failed to get streak", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data": map[string]any{"streak": streak},
	})
}

// UpdateMe handles PUT /api/v1/users/me
// Receives birth_date, birth_time (optional), birth_place from the onboarding flow.
func (h *UserHandler) UpdateMe(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	var req struct {
		BirthDate  string `json:"birth_date"`  // "YYYY-MM-DD"
		BirthTime  string `json:"birth_time"`  // "HH:MM", optional
		BirthPlace string `json:"birth_place"` // city name
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, "invalid request body", http.StatusBadRequest)
		return
	}

	user, err := h.svc.UpdateBirthData(r.Context(), userID, req.BirthDate, req.BirthTime, req.BirthPlace)
	if err != nil {
		slog.Error("update birth data failed", "error", err)
		writeError(w, err.Error(), http.StatusBadRequest)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data": map[string]any{
			"id":           user.ID,
			"email":        user.Email,
			"name":         user.Name,
			"tier":         user.Tier,
			"birth_date":   user.BirthDate,
			"birth_time":   user.BirthTime,
			"birth_place":  user.BirthPlace,
			"is_onboarded": user.IsOnboarded(),
		},
	})
}
