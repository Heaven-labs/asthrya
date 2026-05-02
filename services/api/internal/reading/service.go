// Package reading assembles the final reading output by combining:
//   - Astrology profile (sun sign, element, modality, etc.)
//   - Numerology profile (life path, expression, soul urge)
//   - Matched rules from the rule engine (the actual text interpretations)
//
// Think of it as the "chef" — astrology and numerology are the ingredients,
// the rule engine is the cookbook, and this package plates the final dish.
package reading

import (
	"context"
	"encoding/json"
	"fmt"
	"strconv"
	"time"

	"github.com/asthrya/api/internal/astrology"
	"github.com/asthrya/api/internal/db"
	"github.com/asthrya/api/internal/numerology"
	"github.com/asthrya/api/internal/rules"
	"github.com/asthrya/api/internal/tarot"
)

// Section is one named chunk of a reading (e.g. "core_identity", "love").
type Section struct {
	Key             string   `json:"key"`
	Title           string   `json:"title"`
	Interpretations []string `json:"interpretations"`
}

// ReadingOutput is everything the mobile app needs to render a full reading.
type ReadingOutput struct {
	AstroProfile *astrology.AstroProfile `json:"astro_profile"`
	NumProfile   *numerology.NumProfile  `json:"num_profile"`
	PersonalDay  int                     `json:"personal_day"`
	TarotCard    tarot.Card              `json:"tarot_card"`
	Sections     []Section               `json:"sections"`
	MatchedRules []rules.MatchedRule     `json:"matched_rules"`
}

// sectionMeta maps section keys → human-readable titles shown in the app.
// Keys must match the "section:" values in rules.yaml exactly.
var sectionMeta = map[string]string{
	"core_identity": "Your Core Identity",
	"love":          "Love & Relationships",
	"lifes_purpose": "Life Purpose",
	"souls_desire":  "Inner Desire",
	"todays_energy": "Today's Energy",
}

// sectionOrder controls the order sections appear in the reading.
var sectionOrder = []string{
	"core_identity",
	"love",
	"lifes_purpose",
	"souls_desire",
	"todays_energy",
}

// Service holds the rule engine and the DB (for persisting readings).
type Service struct {
	engine *rules.Engine
	db     *db.Pool
}

// New creates a ready-to-use reading service.
func New(engine *rules.Engine, database *db.Pool) *Service {
	return &Service{engine: engine, db: database}
}

// Generate creates a new reading for the given user and saves it to the database.
func (s *Service) Generate(ctx context.Context, user *db.User) (*ReadingOutput, error) {
	if user.BirthDate == "" {
		return nil, fmt.Errorf("user has no birth date — cannot generate reading")
	}

	// 1. Calculate astrology profile from birth date
	astroProfile, err := astrology.GetProfile(user.BirthDate)
	if err != nil {
		return nil, fmt.Errorf("calculating astrology profile: %w", err)
	}

	// 2. Calculate numerology profile from birth date + name
	numProfile := numerology.GetProfile(user.BirthDate, user.Name)

	// 3. Calculate personal day (today's cosmic energy number)
	today := time.Now().Format("2006-01-02")
	personalDay := numerology.PersonalDay(user.BirthDate, today)

	// 4. Build the profile map that the rule engine understands
	//    String keys map to string values — the YAML conditions use strings too
	profile := map[string]string{
		"sun_sign":     string(astroProfile.SunSign),
		"life_path":    strconv.Itoa(numProfile.LifePath),
		"soul_urge":    strconv.Itoa(numProfile.SoulUrge),
		"daily_number": strconv.Itoa(personalDay),
	}

	// 5. Ask the rule engine: which rules match this profile?
	matched := s.engine.Match(profile)

	// 6. Group matched rules by section, in order
	sections := groupIntoSections(matched)

	// 7. Get today's tarot card — deterministic per person per day
	birthMonth := 1
	if len(user.BirthDate) >= 7 {
		fmt.Sscanf(user.BirthDate[5:7], "%d", &birthMonth)
	}
	tarotCard := tarot.CardOfDay(personalDay, birthMonth)

	output := &ReadingOutput{
		AstroProfile: astroProfile,
		NumProfile:   numProfile,
		PersonalDay:  personalDay,
		TarotCard:    tarotCard,
		Sections:     sections,
		MatchedRules: matched,
	}

	// 7. Persist to DB so the user can view reading history
	if err := s.db.CreateReading(ctx, user.ID, output); err != nil {
		// Non-fatal — return reading even if save fails (we'll log this in production)
		fmt.Printf("warning: failed to save reading for user %s: %v\n", user.ID, err)
	}

	return output, nil
}

// GetDaily returns today's reading for the user.
// If a reading was already generated today, it returns that one (same reading all day).
// Only generates a new one if none exists yet for today.
func (s *Service) GetDaily(ctx context.Context, user *db.User) (*ReadingOutput, error) {
	if user.BirthDate == "" {
		return nil, fmt.Errorf("user has no birth date")
	}

	// Check for a cached reading from today
	raw, err := s.db.GetTodaysDailyReading(ctx, user.ID)
	if err == nil && raw != nil {
		// Found one — unmarshal and return it
		var cached ReadingOutput
		if jsonErr := json.Unmarshal(raw, &cached); jsonErr == nil {
			return &cached, nil
		}
		// Unmarshal failed (shouldn't happen) — fall through to generate fresh
	}

	// Nothing cached yet today — generate and persist
	return s.Generate(ctx, user)
}

// groupIntoSections organises MatchedRules into ordered Section slices.
// Multiple rules can share the same section — their interpretations are joined in order.
func groupIntoSections(matched []rules.MatchedRule) []Section {
	// Collect interpretations per section key
	byKey := make(map[string][]string)
	for _, r := range matched {
		byKey[r.Section] = append(byKey[r.Section], r.Interpretation)
	}

	// Build sections in canonical order (skip empty ones)
	var sections []Section
	for _, key := range sectionOrder {
		interps, ok := byKey[key]
		if !ok || len(interps) == 0 {
			continue
		}
		title, exists := sectionMeta[key]
		if !exists {
			title = key // fallback: use the key itself as title
		}
		sections = append(sections, Section{
			Key:             key,
			Title:           title,
			Interpretations: interps,
		})
	}
	return sections
}
