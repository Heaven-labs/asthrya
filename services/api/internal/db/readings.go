package db

import (
	"context"
	"encoding/json"
	"fmt"
	"time"
)

// GetStreak returns the number of consecutive days the user has at least one reading.
// Today counts if a reading exists today; otherwise yesterday counts (today hasn't ended yet).
// A gap of 2+ days resets the streak to 0.
func (d *Pool) GetStreak(ctx context.Context, userID string) (int, error) {
	rows, err := d.Pool.Query(ctx, `
		SELECT DISTINCT DATE(created_at)::text AS day
		FROM readings
		WHERE user_id = $1
		  AND created_at >= CURRENT_DATE - INTERVAL '365 days'
		ORDER BY day DESC
		LIMIT 366
	`, userID)
	if err != nil {
		return 0, fmt.Errorf("querying streak: %w", err)
	}
	defer rows.Close()

	var days []string
	for rows.Next() {
		var day string
		if err := rows.Scan(&day); err != nil {
			return 0, fmt.Errorf("scanning streak row: %w", err)
		}
		days = append(days, day)
	}
	if err := rows.Err(); err != nil {
		return 0, err
	}
	if len(days) == 0 {
		return 0, nil
	}

	const layout = "2006-01-02"
	today := time.Now().UTC().Truncate(24 * time.Hour)

	mostRecent, err := time.Parse(layout, days[0])
	if err != nil {
		return 0, fmt.Errorf("parsing streak date: %w", err)
	}

	// Streak is dead if most recent reading was 2+ days ago
	daysAgo := int(today.Sub(mostRecent).Hours() / 24)
	if daysAgo > 1 {
		return 0, nil
	}

	// Count backwards from most recent reading
	streak := 1
	for i := 1; i < len(days); i++ {
		prev, _ := time.Parse(layout, days[i-1])
		curr, _ := time.Parse(layout, days[i])
		if int(prev.Sub(curr).Hours()/24) == 1 {
			streak++
		} else {
			break
		}
	}
	return streak, nil
}

// ReadingRow is how a reading is stored in PostgreSQL.
// The full ReadingOutput is encoded as JSON and stored in the sections + full_data columns.
type ReadingRow struct {
	ID        string
	UserID    string
	Type      string
	Sections  json.RawMessage // stores []reading.Section as JSON
	FullData  json.RawMessage // stores the complete ReadingOutput as JSON
	CreatedAt time.Time
}

// ReadingOutput is a minimal interface-compatible type so db package doesn't import reading package
// (that would create a circular import). We accept any value and marshal it ourselves.

// CreateReading persists a reading to the database.
// output is *reading.ReadingOutput — we accept any to avoid circular imports.
func (d *Pool) CreateReading(ctx context.Context, userID string, output any) error {
	fullData, err := json.Marshal(output)
	if err != nil {
		return fmt.Errorf("marshaling reading output: %w", err)
	}

	// Extract sections for the dedicated column (for efficient querying)
	type withSections struct {
		Sections json.RawMessage `json:"sections"`
	}
	var ws withSections
	_ = json.Unmarshal(fullData, &ws)

	_, err = d.Pool.Exec(ctx, `
		INSERT INTO readings (user_id, type, sections, full_data)
		VALUES ($1, $2, $3, $4)
	`, userID, "full", ws.Sections, fullData)
	if err != nil {
		return fmt.Errorf("inserting reading: %w", err)
	}
	return nil
}

// GetReadingByID returns a single reading belonging to the user.
func (d *Pool) GetReadingByID(ctx context.Context, readingID, userID string) (*ReadingRow, error) {
	row := d.Pool.QueryRow(ctx, `
		SELECT id, user_id, type, sections, full_data, created_at
		FROM readings
		WHERE id = $1 AND user_id = $2
	`, readingID, userID)

	var r ReadingRow
	if err := row.Scan(&r.ID, &r.UserID, &r.Type, &r.Sections, &r.FullData, &r.CreatedAt); err != nil {
		return nil, fmt.Errorf("getting reading %s: %w", readingID, err)
	}
	return &r, nil
}

// GetReadingsByUserID returns paginated reading history for a user (newest first).
func (d *Pool) GetReadingsByUserID(ctx context.Context, userID string, limit, offset int) ([]*ReadingRow, error) {
	rows, err := d.Pool.Query(ctx, `
		SELECT id, user_id, type, sections, full_data, created_at
		FROM readings
		WHERE user_id = $1
		ORDER BY created_at DESC
		LIMIT $2 OFFSET $3
	`, userID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("listing readings: %w", err)
	}
	defer rows.Close()

	var readings []*ReadingRow
	for rows.Next() {
		var r ReadingRow
		if err := rows.Scan(&r.ID, &r.UserID, &r.Type, &r.Sections, &r.FullData, &r.CreatedAt); err != nil {
			return nil, fmt.Errorf("scanning reading row: %w", err)
		}
		readings = append(readings, &r)
	}
	return readings, rows.Err()
}

// GetTodaysDailyReading returns the raw JSON of the most recent reading generated
// today for the user, or nil if none exists yet.
// Returns json.RawMessage so the reading package can unmarshal it without a
// circular import.
func (d *Pool) GetTodaysDailyReading(ctx context.Context, userID string) (json.RawMessage, error) {
	var fullData json.RawMessage
	err := d.Pool.QueryRow(ctx, `
		SELECT full_data
		FROM readings
		WHERE user_id = $1
		  AND created_at >= CURRENT_DATE
		  AND created_at < CURRENT_DATE + INTERVAL '1 day'
		ORDER BY created_at DESC
		LIMIT 1
	`, userID).Scan(&fullData)
	if err != nil {
		// No reading today — caller should generate a fresh one
		return nil, nil //nolint
	}
	return fullData, nil
}
