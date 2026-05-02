package handler

import (
	"encoding/json"
	"net/http"

	"github.com/asthrya/api/internal/auth"
	"github.com/asthrya/api/internal/compatibility"
	"github.com/asthrya/api/internal/db"
)

// GetCompatibility handles POST /api/v1/readings/compatibility
// Body: { "partner_name": string, "partner_birth_date": "YYYY-MM-DD" }
func GetCompatibility(database *db.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		userID, ok := auth.UserIDFromContext(r.Context())
		if !ok {
			writeError(w, "unauthorized", http.StatusUnauthorized)
			return
		}

		user, err := database.GetUserByID(r.Context(), userID)
		if err != nil {
			writeError(w, "user not found", http.StatusNotFound)
			return
		}

		if !user.IsOnboarded() {
			writeError(w, "complete onboarding first", http.StatusBadRequest)
			return
		}

		var req struct {
			PartnerName      string `json:"partner_name"`
			PartnerBirthDate string `json:"partner_birth_date"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeError(w, "invalid request body", http.StatusBadRequest)
			return
		}
		if req.PartnerName == "" || req.PartnerBirthDate == "" {
			writeError(w, "partner_name and partner_birth_date are required", http.StatusBadRequest)
			return
		}

		result, err := compatibility.Calculate(
			user.Name, user.BirthDate,
			req.PartnerName, req.PartnerBirthDate,
		)
		if err != nil {
			writeError(w, "could not calculate compatibility: "+err.Error(), http.StatusBadRequest)
			return
		}

		writeJSON(w, http.StatusOK, map[string]any{"data": result})
	}
}
