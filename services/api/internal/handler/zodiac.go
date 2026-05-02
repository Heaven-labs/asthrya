package handler

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/asthrya/api/internal/astrology"
)

// ZodiacInfo is the full payload returned by GET /api/v1/zodiac/:sign.
// No auth required — public endpoint.
type ZodiacInfo struct {
	Sign         string   `json:"sign"`
	Symbol       string   `json:"symbol"`
	Element      string   `json:"element"`
	Modality     string   `json:"modality"`
	RulingPlanet string   `json:"ruling_planet"`
	Dates        string   `json:"dates"`         // human-readable date range
	Keywords     []string `json:"keywords"`
	Strengths    []string `json:"strengths"`
	Challenges   []string `json:"challenges"`
	CompatibleWith []string `json:"compatible_with"`
}

var zodiacData = map[string]ZodiacInfo{
	"aries": {
		Sign: "Aries", Symbol: "♈", Element: "Fire", Modality: "Cardinal",
		RulingPlanet: "Mars", Dates: "March 21 – April 19",
		Keywords:       []string{"pioneering", "bold", "impulsive", "courageous", "direct"},
		Strengths:      []string{"Natural leader", "Fearlessly initiates", "Boundless energy", "Honest to a fault"},
		Challenges:     []string{"Impatience", "Acting before thinking", "Difficulty finishing what's started"},
		CompatibleWith: []string{"Leo", "Sagittarius", "Gemini", "Aquarius"},
	},
	"taurus": {
		Sign: "Taurus", Symbol: "♉", Element: "Earth", Modality: "Fixed",
		RulingPlanet: "Venus", Dates: "April 20 – May 20",
		Keywords:       []string{"patient", "reliable", "sensual", "stubborn", "grounded"},
		Strengths:      []string{"Deeply loyal", "Builds lasting things", "Excellent taste", "Calm under pressure"},
		Challenges:     []string{"Resistance to change", "Possessiveness", "Slow to forgive"},
		CompatibleWith: []string{"Virgo", "Capricorn", "Cancer", "Pisces"},
	},
	"gemini": {
		Sign: "Gemini", Symbol: "♊", Element: "Air", Modality: "Mutable",
		RulingPlanet: "Mercury", Dates: "May 21 – June 20",
		Keywords:       []string{"curious", "adaptable", "witty", "restless", "communicative"},
		Strengths:      []string{"Brilliant conversationalist", "Learns anything fast", "Sees all sides", "Brings levity"},
		Challenges:     []string{"Inconsistency", "Superficiality", "Difficulty committing"},
		CompatibleWith: []string{"Libra", "Aquarius", "Aries", "Leo"},
	},
	"cancer": {
		Sign: "Cancer", Symbol: "♋", Element: "Water", Modality: "Cardinal",
		RulingPlanet: "Moon", Dates: "June 21 – July 22",
		Keywords:       []string{"intuitive", "nurturing", "protective", "emotional", "imaginative"},
		Strengths:      []string{"Deep emotional intelligence", "Creates safety for others", "Loyal beyond measure", "Gifted memory"},
		Challenges:     []string{"Moodiness", "Difficulty letting go", "Retreat into the shell"},
		CompatibleWith: []string{"Scorpio", "Pisces", "Taurus", "Virgo"},
	},
	"leo": {
		Sign: "Leo", Symbol: "♌", Element: "Fire", Modality: "Fixed",
		RulingPlanet: "Sun", Dates: "July 23 – August 22",
		Keywords:       []string{"generous", "dramatic", "confident", "loyal", "creative"},
		Strengths:      []string{"Radiates warmth", "Inspires others", "Enormous heart", "Natural performer"},
		Challenges:     []string{"Need for validation", "Pride", "Dominating the room"},
		CompatibleWith: []string{"Aries", "Sagittarius", "Gemini", "Libra"},
	},
	"virgo": {
		Sign: "Virgo", Symbol: "♍", Element: "Earth", Modality: "Mutable",
		RulingPlanet: "Mercury", Dates: "August 23 – September 22",
		Keywords:       []string{"analytical", "precise", "helpful", "modest", "discerning"},
		Strengths:      []string{"Sees what others miss", "Impeccable attention to detail", "Genuinely in service", "Practical wisdom"},
		Challenges:     []string{"Overcritical (of self and others)", "Anxiety", "Difficulty accepting imperfection"},
		CompatibleWith: []string{"Taurus", "Capricorn", "Cancer", "Scorpio"},
	},
	"libra": {
		Sign: "Libra", Symbol: "♎", Element: "Air", Modality: "Cardinal",
		RulingPlanet: "Venus", Dates: "September 23 – October 22",
		Keywords:       []string{"balanced", "charming", "just", "indecisive", "aesthetic"},
		Strengths:      []string{"Natural diplomat", "Sees all perspectives", "Refined taste", "Makes people feel heard"},
		Challenges:     []string{"Indecision", "People-pleasing", "Avoidance of conflict"},
		CompatibleWith: []string{"Gemini", "Aquarius", "Leo", "Sagittarius"},
	},
	"scorpio": {
		Sign: "Scorpio", Symbol: "♏", Element: "Water", Modality: "Fixed",
		RulingPlanet: "Pluto", Dates: "October 23 – November 21",
		Keywords:       []string{"intense", "transformative", "magnetic", "secretive", "perceptive"},
		Strengths:      []string{"Sees through pretense", "Radical transformation", "Fierce loyalty", "Unmatched depth"},
		Challenges:     []string{"Jealousy", "Control issues", "Holding grudges"},
		CompatibleWith: []string{"Cancer", "Pisces", "Virgo", "Capricorn"},
	},
	"sagittarius": {
		Sign: "Sagittarius", Symbol: "♐", Element: "Fire", Modality: "Mutable",
		RulingPlanet: "Jupiter", Dates: "November 22 – December 21",
		Keywords:       []string{"adventurous", "philosophical", "optimistic", "blunt", "freedom-loving"},
		Strengths:      []string{"Infectious enthusiasm", "Seeks truth relentlessly", "Expands horizons", "Natural teacher"},
		Challenges:     []string{"Tactlessness", "Commitment aversion", "Overconfidence"},
		CompatibleWith: []string{"Aries", "Leo", "Libra", "Aquarius"},
	},
	"capricorn": {
		Sign: "Capricorn", Symbol: "♑", Element: "Earth", Modality: "Cardinal",
		RulingPlanet: "Saturn", Dates: "December 22 – January 19",
		Keywords:       []string{"ambitious", "disciplined", "patient", "reserved", "strategic"},
		Strengths:      []string{"Unmatched perseverance", "Plays the long game", "Highly reliable", "Earns everything they have"},
		Challenges:     []string{"Workaholism", "Emotional guardedness", "Excessive self-criticism"},
		CompatibleWith: []string{"Taurus", "Virgo", "Scorpio", "Pisces"},
	},
	"aquarius": {
		Sign: "Aquarius", Symbol: "♒", Element: "Air", Modality: "Fixed",
		RulingPlanet: "Uranus", Dates: "January 20 – February 18",
		Keywords:       []string{"visionary", "humanitarian", "eccentric", "detached", "original"},
		Strengths:      []string{"Thinks generations ahead", "Authentic to the core", "Fights for collective good", "Genuinely original mind"},
		Challenges:     []string{"Emotional detachment", "Contrarianism", "Difficulty with intimacy"},
		CompatibleWith: []string{"Gemini", "Libra", "Aries", "Sagittarius"},
	},
	"pisces": {
		Sign: "Pisces", Symbol: "♓", Element: "Water", Modality: "Mutable",
		RulingPlanet: "Neptune", Dates: "February 19 – March 20",
		Keywords:       []string{"empathic", "dreamy", "creative", "selfless", "spiritual"},
		Strengths:      []string{"Extraordinary empathy", "Creative vision", "Spiritual depth", "Dissolves barriers between people"},
		Challenges:     []string{"Escapism", "Boundary-setting", "Victim mentality"},
		CompatibleWith: []string{"Cancer", "Scorpio", "Taurus", "Capricorn"},
	},
}

// GetZodiac handles GET /api/v1/zodiac/:sign (public — no auth needed)
func GetZodiac(w http.ResponseWriter, r *http.Request) {
	sign := chi.URLParam(r, "sign")

	info, ok := zodiacData[sign]
	if !ok {
		writeError(w, "unknown zodiac sign: "+sign, http.StatusNotFound)
		return
	}

	// Map the astrology package's full profile on top
	astroProfile, err := astrology.GetProfile("2000-" + signToSampleDate(sign))
	if err == nil {
		info.Symbol = string(astroProfile.Symbol)
	}

	writeJSON(w, http.StatusOK, map[string]any{"data": info})
}

// signToSampleDate returns a mid-sign date for symbol lookup only.
func signToSampleDate(sign string) string {
	dates := map[string]string{
		"aries": "04-01", "taurus": "05-01", "gemini": "06-01",
		"cancer": "07-01", "leo": "08-01", "virgo": "09-01",
		"libra": "10-01", "scorpio": "11-01", "sagittarius": "12-01",
		"capricorn": "01-01", "aquarius": "02-01", "pisces": "03-01",
	}
	if d, ok := dates[sign]; ok {
		return d
	}
	return "01-01"
}
