// Package numerology implements Pythagorean numerology calculations.
// Three numbers form the core profile:
//   - Life Path:   who you are at your core (from birth date)
//   - Expression:  your natural talents (from full name, all letters)
//   - Soul Urge:   your inner desire (from name vowels only)
package numerology

import "strings"

// Pythagorean letter-to-number chart
var letterValue = map[rune]int{
	'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5, 'f': 6, 'g': 7, 'h': 8, 'i': 9,
	'j': 1, 'k': 2, 'l': 3, 'm': 4, 'n': 5, 'o': 6, 'p': 7, 'q': 8, 'r': 9,
	's': 1, 't': 2, 'u': 3, 'v': 4, 'w': 5, 'x': 6, 'y': 7, 'z': 8,
}

var isVowel = map[rune]bool{
	'a': true, 'e': true, 'i': true, 'o': true, 'u': true,
}

// NumProfile holds all three core numerology numbers.
type NumProfile struct {
	LifePath   int `json:"life_path"`
	Expression int `json:"expression"`
	SoulUrge   int `json:"soul_urge"`
}

// GetProfile calculates all three numbers from birth date and full name.
func GetProfile(birthDate, name string) *NumProfile {
	return &NumProfile{
		LifePath:   lifePath(birthDate),
		Expression: expression(name),
		SoulUrge:   soulUrge(name),
	}
}

// lifePath sums all digits in the birth date, then reduces to a single digit
// (or master number 11, 22, 33).
// Example: 1990-03-15 → 1+9+9+0+0+3+1+5 = 28 → 2+8 = 10 → 1+0 = 1
func lifePath(birthDate string) int {
	sum := 0
	for _, ch := range birthDate {
		if ch >= '0' && ch <= '9' {
			sum += int(ch - '0')
		}
	}
	return reduce(sum)
}

// expression sums values for ALL letters in the name.
func expression(name string) int {
	sum := 0
	for _, ch := range strings.ToLower(name) {
		if v, ok := letterValue[ch]; ok {
			sum += v
		}
	}
	return reduce(sum)
}

// soulUrge sums values for VOWEL letters only.
func soulUrge(name string) int {
	sum := 0
	for _, ch := range strings.ToLower(name) {
		if isVowel[ch] {
			if v, ok := letterValue[ch]; ok {
				sum += v
			}
		}
	}
	return reduce(sum)
}

// reduce collapses a number to a single digit, preserving master numbers 11, 22, 33.
func reduce(n int) int {
	for n > 9 && n != 11 && n != 22 && n != 33 {
		sum := 0
		for n > 0 {
			sum += n % 10
			n /= 10
		}
		n = sum
	}
	return n
}

// PersonalDay calculates the personal day number for a given date.
// It's based on the user's birth month + day reduced with the current date.
// This drives the daily reading.
func PersonalDay(birthDate, todayDate string) int {
	// Extract birth month + day digits
	birthSum := 0
	for i, ch := range birthDate {
		if i >= 5 { // MM-DD part only (skip year)
			if ch >= '0' && ch <= '9' {
				birthSum += int(ch - '0')
			}
		}
	}

	// Sum today's full date digits
	todaySum := 0
	for _, ch := range todayDate {
		if ch >= '0' && ch <= '9' {
			todaySum += int(ch - '0')
		}
	}

	return reduce(birthSum + todaySum)
}
