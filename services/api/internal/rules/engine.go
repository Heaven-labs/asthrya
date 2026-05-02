// Package rules loads interpretation rules from the embedded YAML file
// and matches them against a user's cosmic profile.
//
// Think of it like a decision tree in a spreadsheet:
//   - Each row (rule) says "IF sun_sign=aries AND section=core_identity THEN say this text"
//   - Engine.Match() scans every row and collects all that match the input
package rules

import (
	_ "embed"
	"fmt"

	"gopkg.in/yaml.v3"
)

// go:embed tells the Go compiler to bake the YAML file directly into the
// compiled binary at build time. No file path needed at runtime — it just works.
//
//go:embed rules.yaml
var rulesYAML []byte

// Rule is one row in our interpretation spreadsheet.
type Rule struct {
	ID             string            `yaml:"id"`
	Category       string            `yaml:"category"`    // "astrology" | "numerology" | "daily"
	Subcategory    string            `yaml:"subcategory"` // "sun_sign" | "life_path" | etc.
	Section        string            `yaml:"section"`     // which section of the reading this belongs to
	Conditions     map[string]string `yaml:"conditions"`  // ALL must match (logical AND)
	Weight         int               `yaml:"weight"`      // higher weight = shown first
	Interpretation string            `yaml:"interpretation"`
}

// MatchedRule is what we return — the rule plus which section it belongs to.
type MatchedRule struct {
	RuleID         string `json:"rule_id"`
	Section        string `json:"section"`
	Category       string `json:"category"`
	Weight         int    `json:"weight"`
	Interpretation string `json:"interpretation"`
}

// Engine holds all loaded rules in memory. Load once at server startup, reuse forever.
type Engine struct {
	rules []Rule
}

type rulesFile struct {
	Rules []Rule `yaml:"rules"`
}

// Load parses the embedded YAML and returns a ready-to-use Engine.
// Call this once at startup — it's cheap after the first parse.
func Load() (*Engine, error) {
	var rf rulesFile
	if err := yaml.Unmarshal(rulesYAML, &rf); err != nil {
		return nil, fmt.Errorf("parsing rules.yaml: %w", err)
	}
	return &Engine{rules: rf.Rules}, nil
}

// Match finds every rule where ALL conditions match the given profile map.
//
// profile example:
//
//	{
//	  "sun_sign":      "aries",
//	  "life_path":     "7",
//	  "soul_urge":     "3",
//	  "daily_number":  "5",
//	}
//
// Returns matched rules sorted by weight (highest first) within each section.
func (e *Engine) Match(profile map[string]string) []MatchedRule {
	var matched []MatchedRule

	for _, rule := range e.rules {
		if matchesAll(rule.Conditions, profile) {
			matched = append(matched, MatchedRule{
				RuleID:         rule.ID,
				Section:        rule.Section,
				Category:       rule.Category,
				Weight:         rule.Weight,
				Interpretation: rule.Interpretation,
			})
		}
	}

	// Sort by weight descending so highest-weight rules appear first.
	sortByWeight(matched)
	return matched
}

// matchesAll returns true only if every condition key/value is present in profile.
// If a rule has zero conditions it matches everything (shouldn't happen in practice).
func matchesAll(conditions, profile map[string]string) bool {
	for key, val := range conditions {
		if profile[key] != val {
			return false
		}
	}
	return true
}

// sortByWeight does a simple insertion sort (our list is small — ~10-20 matches max).
func sortByWeight(rules []MatchedRule) {
	for i := 1; i < len(rules); i++ {
		for j := i; j > 0 && rules[j].Weight > rules[j-1].Weight; j-- {
			rules[j], rules[j-1] = rules[j-1], rules[j]
		}
	}
}
