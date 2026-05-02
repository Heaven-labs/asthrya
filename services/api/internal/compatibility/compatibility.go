// Package compatibility calculates how well two people's cosmic profiles align.
//
// Compatibility is scored across three dimensions:
//   - Element synergy   (40 pts) — how their sun sign elements interact
//   - Modality synergy  (30 pts) — how their cardinal/fixed/mutable energies mesh
//   - Life path synergy (30 pts) — numerological compatibility of their life paths
//
// Total: 0–100. We also return a label and a detailed interpretation per dimension.
package compatibility

import (
	"fmt"

	"github.com/asthrya/api/internal/astrology"
	"github.com/asthrya/api/internal/numerology"
)

// Result is everything the mobile app needs to render a compatibility reading.
type Result struct {
	Score      int      `json:"score"`       // 0–100
	Label      string   `json:"label"`       // "Cosmic Match", "Strong Harmony", etc.
	Summary    string   `json:"summary"`     // one-paragraph headline insight
	Dimensions []Dimension `json:"dimensions"`

	// Profiles for display
	PersonA Profile `json:"person_a"`
	PersonB Profile `json:"person_b"`
}

// Profile is the condensed cosmic identity of one person.
type Profile struct {
	Name        string `json:"name"`
	SunSign     string `json:"sun_sign"`
	Element     string `json:"element"`
	Modality    string `json:"modality"`
	Symbol      string `json:"symbol"`
	LifePath    int    `json:"life_path"`
}

// Dimension is one scored axis of the reading with its own interpretation.
type Dimension struct {
	Name           string `json:"name"`
	Score          int    `json:"score"` // 0–100 for this dimension only
	Interpretation string `json:"interpretation"`
}

// ─── Element compatibility ────────────────────────────────────────────────────

// elementScore returns 0–100 for how two elements interact.
// Based on classical astrology elemental affinities.
var elementScore = map[[2]string]int{
	{"fire", "fire"}:   80,
	{"fire", "air"}:    90,
	{"fire", "earth"}:  45,
	{"fire", "water"}:  35,
	{"earth", "earth"}: 80,
	{"earth", "water"}: 90,
	{"earth", "fire"}:  45,
	{"earth", "air"}:   40,
	{"air", "air"}:     75,
	{"air", "fire"}:    90,
	{"air", "water"}:   45,
	{"air", "earth"}:   40,
	{"water", "water"}: 80,
	{"water", "earth"}: 90,
	{"water", "fire"}:  35,
	{"water", "air"}:   45,
}

func getElementScore(a, b string) int {
	if s, ok := elementScore[[2]string{a, b}]; ok {
		return s
	}
	if s, ok := elementScore[[2]string{b, a}]; ok {
		return s
	}
	return 50
}

var elementInterpretations = map[[2]string]string{
	{"fire", "fire"}:   "Two fire signs together create a blazing, passionate dynamic — you ignite each other's ambitions and enthusiasm. The risk is burning too hot without grounding. Channel that shared fire toward a common vision and you become unstoppable.",
	{"fire", "air"}:    "Fire and Air are one of the most naturally harmonious combinations in the zodiac. Air fans fire's flames — you intellectually excite each other, dream big together, and rarely run out of things to say or explore. This is the pairing of ideas and action.",
	{"fire", "earth"}:  "Fire and Earth have much to learn from each other, but friction comes naturally. Fire brings inspiration that Earth tends to dampen with practicality — and Earth's steadiness can frustrate Fire's need for speed. The reward is real if you meet halfway.",
	{"fire", "water"}:  "Fire and Water create steam — powerful but volatile. You can move each other deeply and inspire transformation, but your fundamental needs (freedom vs. depth, action vs. feeling) often pull in opposite directions. This relationship demands intention.",
	{"earth", "earth"}: "Two Earth signs build something real together. You share values around stability, loyalty, and the long game. The risk is rigidity — neither of you moves easily. But the foundation you create together tends to last.",
	{"earth", "water"}:  "Earth and Water nourish each other naturally. Water's emotional depth finds safety in Earth's steadiness, and Earth is softened and humanised by Water's feeling. This is one of the most complementary elemental pairings.",
	{"earth", "air"}:   "Earth and Air operate in different worlds — one in the tangible, one in the abstract. You can stimulate each other beautifully, but you'll need to consistently bridge the gap between ideas (Air) and execution (Earth).",
	{"earth", "fire"}:  "Earth's grounding meets Fire's spark — you can build something meaningful together if Fire slows down enough and Earth opens up enough. Patience is the key that unlocks this pairing.",
	{"air", "air"}:     "Two Air signs create a meeting of minds. You'll never run out of conversation, ideas, or intellectual exploration. The challenge is landing — all that Air energy needs moments of grounding to turn vision into reality.",
	{"air", "water"}:   "Air's logic and Water's emotion can create beautiful complementarity — or constant frustration. You understand the world in fundamentally different ways. The connection is real when you let each other be different rather than trying to convert each other.",
	{"water", "water"}: "Two Water signs dive deep together. You understand each other's emotional world intuitively, often without words. The risk is getting lost in shared feeling — you both need to remember to come up for air and connect with the practical world.",
	{"water", "earth"}:  "Water and Earth create the conditions for life. You nourish and steady each other. Water's feeling is held by Earth's structure, and Earth is kept emotionally alive by Water's depth. A quietly powerful pairing.",
}

func getElementInterpretation(a, b string) string {
	if s, ok := elementInterpretations[[2]string{a, b}]; ok {
		return s
	}
	if s, ok := elementInterpretations[[2]string{b, a}]; ok {
		return s
	}
	return "Your elements create an interesting dynamic that requires conscious navigation."
}

// ─── Modality compatibility ───────────────────────────────────────────────────

var modalityScore = map[[2]string]int{
	{"cardinal", "cardinal"}: 55,
	{"cardinal", "fixed"}:    60,
	{"cardinal", "mutable"}:  85,
	{"fixed", "fixed"}:       50,
	{"fixed", "mutable"}:     80,
	{"mutable", "mutable"}:   70,
}

func getModalityScore(a, b string) int {
	if s, ok := modalityScore[[2]string{a, b}]; ok {
		return s
	}
	if s, ok := modalityScore[[2]string{b, a}]; ok {
		return s
	}
	return 60
}

var modalityInterpretations = map[[2]string]string{
	{"cardinal", "cardinal"}: "Two Cardinals both want to lead. There's tremendous drive and initiative between you, but also competition for the steering wheel. You'll need to negotiate who drives when — the result can be extraordinary if you find that rhythm.",
	{"cardinal", "fixed"}:    "Cardinal initiates, Fixed sustains. You complement each other's strengths beautifully — one of you starts things, the other sees them through. Friction arises when Fixed resists Cardinal's constant new directions.",
	{"cardinal", "mutable"}:  "A natural partnership: Cardinal provides direction, Mutable provides flexibility. You move well together because Mutable adapts to Cardinal's leadership without losing themselves, and Cardinal appreciates the ease.",
	{"fixed", "fixed"}:       "Two Fixed signs know what they want and don't easily budge. You'll respect each other's conviction, but conflicts can become standoffs. The key is learning that commitment and flexibility aren't opposites.",
	{"fixed", "mutable"}:     "Fixed anchors Mutable's tendency to drift, and Mutable softens Fixed's rigidity. You balance each other in a way that feels stabilising — Mutable brings adaptability that Fixed needs; Fixed brings groundedness that Mutable craves.",
	{"mutable", "mutable"}:   "Two Mutables are highly adaptable together — you'll flow, explore, and change direction easily. The challenge is finding stability and commitment when both of you are more comfortable with openness than with roots.",
}

func getModalityInterpretation(a, b string) string {
	if s, ok := modalityInterpretations[[2]string{a, b}]; ok {
		return s
	}
	if s, ok := modalityInterpretations[[2]string{b, a}]; ok {
		return s
	}
	return "Your modalities create an interesting interplay of energy and direction."
}

// ─── Life path compatibility ──────────────────────────────────────────────────

func lifePathScore(a, b int) int {
	if a == b {
		return 85 // same path — deep mutual understanding
	}
	diff := a - b
	if diff < 0 {
		diff = -diff
	}
	// Complementary numbers (1+2, 3+6, 4+8, 5+9, 7+11, etc.) score highly
	complementary := map[[2]int]int{
		{1, 9}: 90, {2, 8}: 85, {3, 6}: 90, {3, 9}: 80,
		{4, 8}: 85, {5, 9}: 80, {1, 5}: 80, {2, 6}: 85,
		{7, 2}: 75, {11, 2}: 90, {22, 4}: 90, {1, 2}: 70,
	}
	if s, ok := complementary[[2]int{a, b}]; ok {
		return s
	}
	if s, ok := complementary[[2]int{b, a}]; ok {
		return s
	}
	if diff <= 1 {
		return 75
	}
	if diff <= 3 {
		return 65
	}
	return 55
}

func lifePathInterpretation(a, b int) string {
	if a == b {
		return fmt.Sprintf("You share Life Path %d — you understand each other's core drive at a fundamental level. You're walking the same road. The risk is mirroring each other's patterns without anyone challenging the other to grow.", a)
	}
	return fmt.Sprintf("Life Path %d meets Life Path %d — your soul journeys are distinct, which means you have real things to teach each other. Where one of you is strong, the other is being asked to develop. This kind of difference, if held with curiosity, accelerates both of you.", a, b)
}

// ─── Label and summary ────────────────────────────────────────────────────────

func scoreLabel(score int) string {
	switch {
	case score >= 85:
		return "Cosmic Match"
	case score >= 70:
		return "Strong Harmony"
	case score >= 55:
		return "Complementary Souls"
	case score >= 40:
		return "Challenging Growth"
	default:
		return "Opposite Paths"
	}
}

func scoreSummary(score int, a, b Profile) string {
	switch {
	case score >= 85:
		return fmt.Sprintf("%s and %s share a rare cosmic alignment — your elements, energies, and life paths create a natural resonance. This doesn't mean effortless, but it means the effort feels worth it in a way that's hard to explain.", a.Name, b.Name)
	case score >= 70:
		return fmt.Sprintf("%s and %s have strong natural compatibility. Your differences are the kind that complement rather than clash — each of you brings something the other genuinely needs.", a.Name, b.Name)
	case score >= 55:
		return fmt.Sprintf("%s and %s are complementary souls on different but intersecting paths. Your connection has real depth if you're willing to meet each other across your differences.", a.Name, b.Name)
	case score >= 40:
		return fmt.Sprintf("%s and %s will challenge each other profoundly. This isn't an easy pairing, but challenge is not the same as incompatible. The growth available here is real — if both of you choose it.", a.Name, b.Name)
	default:
		return fmt.Sprintf("%s and %s represent opposite cosmic currents. Attraction is possible — opposites often pull hard — but lasting harmony requires more conscious effort than most connections.", a.Name, b.Name)
	}
}

// ─── Main function ────────────────────────────────────────────────────────────

// Calculate computes the full compatibility result for two people.
func Calculate(nameA, birthDateA, nameB, birthDateB string) (*Result, error) {
	astroA, err := astrology.GetProfile(birthDateA)
	if err != nil {
		return nil, fmt.Errorf("profile for %s: %w", nameA, err)
	}
	astroB, err := astrology.GetProfile(birthDateB)
	if err != nil {
		return nil, fmt.Errorf("profile for %s: %w", nameB, err)
	}

	numA := numerology.GetProfile(birthDateA, nameA)
	numB := numerology.GetProfile(birthDateB, nameB)

	profileA := Profile{
		Name:     nameA,
		SunSign:  string(astroA.SunSign),
		Element:  string(astroA.Element),
		Modality: string(astroA.Modality),
		Symbol:   astroA.Symbol,
		LifePath: numA.LifePath,
	}
	profileB := Profile{
		Name:     nameB,
		SunSign:  string(astroB.SunSign),
		Element:  string(astroB.Element),
		Modality: string(astroB.Modality),
		Symbol:   astroB.Symbol,
		LifePath: numB.LifePath,
	}

	elemScore := getElementScore(profileA.Element, profileB.Element)
	modScore := getModalityScore(profileA.Modality, profileB.Modality)
	lpScore := lifePathScore(numA.LifePath, numB.LifePath)

	// Weighted total: element 40%, modality 30%, life path 30%
	total := (elemScore*40 + modScore*30 + lpScore*30) / 100

	dimensions := []Dimension{
		{
			Name:           "Elemental Synergy",
			Score:          elemScore,
			Interpretation: getElementInterpretation(profileA.Element, profileB.Element),
		},
		{
			Name:           "Energy Dynamic",
			Score:          modScore,
			Interpretation: getModalityInterpretation(profileA.Modality, profileB.Modality),
		},
		{
			Name:           "Soul Path",
			Score:          lpScore,
			Interpretation: lifePathInterpretation(numA.LifePath, numB.LifePath),
		},
	}

	result := &Result{
		Score:      total,
		Label:      scoreLabel(total),
		Summary:    scoreSummary(total, profileA, profileB),
		Dimensions: dimensions,
		PersonA:    profileA,
		PersonB:    profileB,
	}

	return result, nil
}
