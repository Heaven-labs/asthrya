package handler

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"

	"github.com/asthrya/api/internal/auth"
	"github.com/asthrya/api/internal/db"
	"github.com/asthrya/api/internal/reading"
)

// ReadingHandler wires HTTP requests to the reading service.
type ReadingHandler struct {
	svc *reading.Service
	db  *db.Pool
}

// NewReadingHandler creates the handler. Both svc and database are required.
func NewReadingHandler(svc *reading.Service, database *db.Pool) *ReadingHandler {
	return &ReadingHandler{svc: svc, db: database}
}

// Generate handles POST /api/v1/readings/generate
// Creates a brand-new reading for the authenticated user.
func (h *ReadingHandler) Generate(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	user, err := h.db.GetUserByID(r.Context(), userID)
	if err != nil {
		writeError(w, "user not found", http.StatusNotFound)
		return
	}

	if !user.IsOnboarded() {
		writeError(w, "complete onboarding before generating a reading", http.StatusBadRequest)
		return
	}

	output, err := h.svc.Generate(r.Context(), user)
	if err != nil {
		writeError(w, "failed to generate reading: "+err.Error(), http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"data": output})
}

// GetDaily handles GET /api/v1/readings/daily
// Returns today's reading (cached or freshly generated).
func (h *ReadingHandler) GetDaily(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	user, err := h.db.GetUserByID(r.Context(), userID)
	if err != nil {
		writeError(w, "user not found", http.StatusNotFound)
		return
	}

	if !user.IsOnboarded() {
		writeError(w, "complete onboarding before getting daily reading", http.StatusBadRequest)
		return
	}

	output, err := h.svc.GetDaily(r.Context(), user)
	if err != nil {
		writeError(w, "failed to get daily reading: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// output might be a *rawReading (from cache) or *reading.ReadingOutput (freshly generated).
	// Both serialize cleanly to JSON.
	writeJSON(w, http.StatusOK, map[string]any{"data": output})
}

// GetByID handles GET /api/v1/readings/{id}
// Returns a specific reading from history.
func (h *ReadingHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	readingID := chi.URLParam(r, "id")
	if readingID == "" {
		writeError(w, "reading id required", http.StatusBadRequest)
		return
	}

	row, err := h.db.GetReadingByID(r.Context(), readingID, userID)
	if err != nil {
		writeError(w, "reading not found", http.StatusNotFound)
		return
	}

	// Return the stored full_data JSON directly — already the complete ReadingOutput shape
	writeJSON(w, http.StatusOK, map[string]any{"data": json.RawMessage(row.FullData)})
}

// List handles GET /api/v1/readings
// Returns paginated reading history. Query params: limit (default 10), offset (default 0)
func (h *ReadingHandler) List(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.UserIDFromContext(r.Context())
	if !ok {
		writeError(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	limit := 10
	offset := 0
	if l := r.URL.Query().Get("limit"); l != "" {
		if v, err := strconv.Atoi(l); err == nil && v > 0 && v <= 50 {
			limit = v
		}
	}
	if o := r.URL.Query().Get("offset"); o != "" {
		if v, err := strconv.Atoi(o); err == nil && v >= 0 {
			offset = v
		}
	}

	rows, err := h.db.GetReadingsByUserID(r.Context(), userID, limit, offset)
	if err != nil {
		writeError(w, "failed to list readings", http.StatusInternalServerError)
		return
	}

	// Return slim list items (id + created_at + sections summary)
	type listItem struct {
		ID        string          `json:"id"`
		CreatedAt string          `json:"created_at"`
		Sections  json.RawMessage `json:"sections"`
	}
	items := make([]listItem, len(rows))
	for i, row := range rows {
		items[i] = listItem{
			ID:        row.ID,
			CreatedAt: row.CreatedAt.Format("2006-01-02T15:04:05Z"),
			Sections:  row.Sections,
		}
	}

	writeJSON(w, http.StatusOK, map[string]any{"data": map[string]any{
		"readings": items,
		"limit":    limit,
		"offset":   offset,
	}})
}
