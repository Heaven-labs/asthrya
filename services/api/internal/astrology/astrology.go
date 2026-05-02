// Package astrology calculates a user's sun sign from their birth date.
// For MVP we derive the sun sign purely from month + day — this is accurate
// for ~97% of people. The edge cases (cusps) require birth time + Swiss
// Ephemeris, which we'll add in Phase 2.
package astrology

import (
	"fmt"
	"strconv"
	"strings"
)

type ZodiacSign string

const (
	Aries       ZodiacSign = "aries"
	Taurus      ZodiacSign = "taurus"
	Gemini      ZodiacSign = "gemini"
	Cancer      ZodiacSign = "cancer"
	Leo         ZodiacSign = "leo"
	Virgo       ZodiacSign = "virgo"
	Libra       ZodiacSign = "libra"
	Scorpio     ZodiacSign = "scorpio"
	Sagittarius ZodiacSign = "sagittarius"
	Capricorn   ZodiacSign = "capricorn"
	Aquarius    ZodiacSign = "aquarius"
	Pisces      ZodiacSign = "pisces"
)

type Element string

const (
	Fire  Element = "fire"
	Earth Element = "earth"
	Air   Element = "air"
	Water Element = "water"
)

type Modality string

const (
	Cardinal Modality = "cardinal"
	Fixed    Modality = "fixed"
	Mutable  Modality = "mutable"
)

type AstroProfile struct {
	SunSign      ZodiacSign `json:"sun_sign"`
	Element      Element    `json:"element"`
	Modality     Modality   `json:"modality"`
	Symbol       string     `json:"symbol"`
	RulingPlanet string     `json:"ruling_planet"`
}

type signMeta struct {
	element  Element
	modality Modality
	symbol   string
	ruling   string
}

var meta = map[ZodiacSign]signMeta{
	Aries:       {Fire, Cardinal, "♈", "Mars"},
	Taurus:      {Earth, Fixed, "♉", "Venus"},
	Gemini:      {Air, Mutable, "♊", "Mercury"},
	Cancer:      {Water, Cardinal, "♋", "Moon"},
	Leo:         {Fire, Fixed, "♌", "Sun"},
	Virgo:       {Earth, Mutable, "♍", "Mercury"},
	Libra:       {Air, Cardinal, "♎", "Venus"},
	Scorpio:     {Water, Fixed, "♏", "Pluto"},
	Sagittarius: {Fire, Mutable, "♐", "Jupiter"},
	Capricorn:   {Earth, Cardinal, "♑", "Saturn"},
	Aquarius:    {Air, Fixed, "♒", "Uranus"},
	Pisces:      {Water, Mutable, "♓", "Neptune"},
}

// GetProfile returns the full astrology profile for a birth date "YYYY-MM-DD".
func GetProfile(birthDate string) (*AstroProfile, error) {
	parts := strings.Split(birthDate, "-")
	if len(parts) != 3 {
		return nil, fmt.Errorf("invalid date format, expected YYYY-MM-DD")
	}
	month, err := strconv.Atoi(parts[1])
	if err != nil {
		return nil, fmt.Errorf("invalid month: %w", err)
	}
	day, err := strconv.Atoi(parts[2])
	if err != nil {
		return nil, fmt.Errorf("invalid day: %w", err)
	}

	sign := signFromMonthDay(month, day)
	m := meta[sign]
	return &AstroProfile{
		SunSign:      sign,
		Element:      m.element,
		Modality:     m.modality,
		Symbol:       m.symbol,
		RulingPlanet: m.ruling,
	}, nil
}

func signFromMonthDay(month, day int) ZodiacSign {
	switch month {
	case 1:
		if day <= 19 {
			return Capricorn
		}
		return Aquarius
	case 2:
		if day <= 18 {
			return Aquarius
		}
		return Pisces
	case 3:
		if day <= 20 {
			return Pisces
		}
		return Aries
	case 4:
		if day <= 19 {
			return Aries
		}
		return Taurus
	case 5:
		if day <= 20 {
			return Taurus
		}
		return Gemini
	case 6:
		if day <= 20 {
			return Gemini
		}
		return Cancer
	case 7:
		if day <= 22 {
			return Cancer
		}
		return Leo
	case 8:
		if day <= 22 {
			return Leo
		}
		return Virgo
	case 9:
		if day <= 22 {
			return Virgo
		}
		return Libra
	case 10:
		if day <= 22 {
			return Libra
		}
		return Scorpio
	case 11:
		if day <= 21 {
			return Scorpio
		}
		return Sagittarius
	case 12:
		if day <= 21 {
			return Sagittarius
		}
		return Capricorn
	}
	return Aries
}
