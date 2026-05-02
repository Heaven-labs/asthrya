// Package tarot provides the Major Arcana tarot card of the day.
//
// We pick a card deterministically from the 22 Major Arcana using:
//   personal_day + birth_month → consistent card for the whole day,
//   unique to each person (two people on the same day get different cards).
//
// Why deterministic and not random?
// Users will open the app multiple times. If the card changed each time,
// it would feel broken. Same card all day = intentional cosmic signal.
package tarot

// Card represents one Major Arcana tarot card.
type Card struct {
	Number   int    `json:"number"`
	Name     string `json:"name"`
	Symbol   string `json:"symbol"`
	Keywords []string `json:"keywords"`
	Upright  string `json:"upright"`
	Reversed string `json:"reversed"`
	Message  string `json:"message"` // personalised daily message
}

var majorArcana = []Card{
	{
		Number: 0, Name: "The Fool", Symbol: "🌟",
		Keywords: []string{"beginnings", "spontaneity", "faith", "innocence"},
		Upright:  "A new journey begins. You are standing at the edge of something you cannot fully see — and that is exactly the point. The Fool asks you to leap with trust.",
		Reversed: "Recklessness or hesitation — you may be jumping without looking, or refusing to jump at all.",
		Message:  "Something new is asking for your yes. Not your cautious, qualified, conditional yes — your whole yes. What would you do today if you weren't afraid?",
	},
	{
		Number: 1, Name: "The Magician", Symbol: "⚡",
		Keywords: []string{"willpower", "manifestation", "skill", "resourcefulness"},
		Upright:  "You have everything you need. The Magician reminds you that the tools are in your hands — what you lack is not resources but the decision to use them.",
		Reversed: "Manipulation or untapped potential. Are you using your gifts, or hiding them?",
		Message:  "Stop waiting for permission, conditions, or the perfect moment. The perfect moment is now, and the permission is yours alone to give.",
	},
	{
		Number: 2, Name: "The High Priestess", Symbol: "🌙",
		Keywords: []string{"intuition", "mystery", "inner knowing", "stillness"},
		Upright:  "The answer you're looking for isn't outside you. The High Priestess asks you to stop talking, stop seeking, and listen to what your deepest self already knows.",
		Reversed: "Disconnection from intuition, or secrets you're keeping from yourself.",
		Message:  "Before you ask anyone else, ask yourself. Sit in the silence. The knowing is already there.",
	},
	{
		Number: 3, Name: "The Empress", Symbol: "🌿",
		Keywords: []string{"abundance", "nurturing", "creativity", "sensuality"},
		Upright:  "Creation is flowing through you right now. The Empress calls you to tend to what you love — your body, your relationships, your creative work — with full presence.",
		Reversed: "Creative blocks, neglect, or overgiving without receiving.",
		Message:  "Nurture something today. Your creativity, your body, a relationship — pour real care into one thing and watch what grows.",
	},
	{
		Number: 4, Name: "The Emperor", Symbol: "🏔",
		Keywords: []string{"authority", "structure", "stability", "fatherhood"},
		Upright:  "Build something that lasts. The Emperor calls for structure, discipline, and the willingness to be the one who holds things together.",
		Reversed: "Rigidity, control, or an abdication of responsibility.",
		Message:  "Where do you need to establish order in your life? Not control — order. The kind that creates freedom.",
	},
	{
		Number: 5, Name: "The Hierophant", Symbol: "🗝",
		Keywords: []string{"tradition", "belief", "institutions", "guidance"},
		Upright:  "You are being asked to learn from what already exists — a teacher, a tradition, a structured path. There is wisdom in what came before you.",
		Reversed: "Breaking from tradition, or questioning authority that deserves to be questioned.",
		Message:  "Is there wisdom you've been too proud or too rebellious to receive? Or a tradition that no longer fits who you're becoming?",
	},
	{
		Number: 6, Name: "The Lovers", Symbol: "♡",
		Keywords: []string{"love", "choice", "alignment", "values"},
		Upright:  "A choice is before you — and it is not just about love. It's about what you value, who you are becoming, and which path aligns with your truest self.",
		Reversed: "Misalignment, indecision, or choosing with your ego instead of your heart.",
		Message:  "The real question isn't which option is better. It's which option is more you.",
	},
	{
		Number: 7, Name: "The Chariot", Symbol: "🌊",
		Keywords: []string{"determination", "control", "victory", "willpower"},
		Upright:  "Forward movement through sheer will. The Chariot asks you to hold opposing forces — discipline and feeling, strategy and heart — and drive them together toward your goal.",
		Reversed: "Aggression, lack of control, or forcing outcomes.",
		Message:  "You have more control over this situation than you're giving yourself credit for. Take the wheel.",
	},
	{
		Number: 8, Name: "Strength", Symbol: "🦁",
		Keywords: []string{"courage", "patience", "compassion", "inner strength"},
		Upright:  "True strength is not force — it is the quiet courage to keep going, to hold yourself and others with compassion when everything in you wants to react.",
		Reversed: "Self-doubt, weakness, or using force where softness was needed.",
		Message:  "The bravest thing you can do today might be the gentlest.",
	},
	{
		Number: 9, Name: "The Hermit", Symbol: "🕯",
		Keywords: []string{"solitude", "introspection", "guidance", "wisdom"},
		Upright:  "The answer you need will not be found in noise or company. The Hermit asks you to retreat, reflect, and trust your own light to show you the way.",
		Reversed: "Isolation, withdrawal, or refusing guidance from others.",
		Message:  "Give yourself real time alone today. Not distraction — actual solitude. See what surfaces.",
	},
	{
		Number: 10, Name: "Wheel of Fortune", Symbol: "☸",
		Keywords: []string{"cycles", "fate", "turning points", "luck"},
		Upright:  "The wheel is turning. What goes up comes down, and what has been down is rising. You are at a turning point — the question is whether you'll move with it or resist.",
		Reversed: "Resistance to change, or bad luck that feels like it will never turn.",
		Message:  "Nothing stays the same — not the good, not the difficult. Trust the turning.",
	},
	{
		Number: 11, Name: "Justice", Symbol: "⚖",
		Keywords: []string{"truth", "fairness", "law", "cause and effect"},
		Upright:  "What is true will come to light. Justice asks you to act with integrity today, because the consequences of your choices — in both directions — are real.",
		Reversed: "Unfairness, dishonesty, or avoiding accountability.",
		Message:  "Are you being completely honest — with yourself and with others? Justice notices what you might prefer to overlook.",
	},
	{
		Number: 12, Name: "The Hanged Man", Symbol: "🔄",
		Keywords: []string{"suspension", "waiting", "surrender", "new perspective"},
		Upright:  "Pause. Stop trying to force this. The Hanged Man invites you to surrender control and see the situation from a completely different angle — the breakthrough lives in the wait.",
		Reversed: "Stalling, martyrdom, or refusing to let go.",
		Message:  "What would happen if you stopped trying to fix it and simply let it be?",
	},
	{
		Number: 13, Name: "Death", Symbol: "🌑",
		Keywords: []string{"endings", "transformation", "transition", "letting go"},
		Upright:  "Something is ending so something new can begin. Death is not the card of physical death — it is the card of radical transformation. Let what is already dying, go.",
		Reversed: "Resistance to change, stagnation, or clinging to what no longer serves.",
		Message:  "What are you holding onto that you already know you need to release?",
	},
	{
		Number: 14, Name: "Temperance", Symbol: "⚗",
		Keywords: []string{"balance", "patience", "moderation", "purpose"},
		Upright:  "Integration. Temperance asks you to bring together what has been separate — work and rest, mind and heart, vision and practicality — into something coherent and sustainable.",
		Reversed: "Imbalance, excess, or a lack of long-term vision.",
		Message:  "The middle path is not the boring path. It is the one that gets you there.",
	},
	{
		Number: 15, Name: "The Devil", Symbol: "🔗",
		Keywords: []string{"bondage", "materialism", "shadow", "addiction"},
		Upright:  "You are more free than you think. The chains in the Devil card are loose — they stay on by choice, not force. What are you choosing to stay bound to?",
		Reversed: "Releasing a pattern, detachment from what has had too much power over you.",
		Message:  "What habit, thought pattern, or attachment is quietly running your life right now?",
	},
	{
		Number: 16, Name: "The Tower", Symbol: "⚡",
		Keywords: []string{"sudden change", "upheaval", "revelation", "chaos"},
		Upright:  "Something built on an unstable foundation is falling. This is not punishment — it is clarity. What is collapsing needed to collapse so you can build something real.",
		Reversed: "Avoiding necessary change, or the collapse is happening more slowly.",
		Message:  "What in your life has been held together by pretending? The Tower strips away the pretense.",
	},
	{
		Number: 17, Name: "The Star", Symbol: "✦",
		Keywords: []string{"hope", "renewal", "faith", "serenity"},
		Upright:  "After the storm, the stars reappear. The Star brings renewal, hope, and the quiet certainty that healing is happening — even when you can't see it yet.",
		Reversed: "Loss of faith, despair, or disconnection from your inner guidance.",
		Message:  "You are allowed to feel hopeful. In fact, right now, hope is the most courageous thing available to you.",
	},
	{
		Number: 18, Name: "The Moon", Symbol: "🌕",
		Keywords: []string{"illusion", "fear", "subconscious", "dreams"},
		Upright:  "Things are not as clear as they appear. The Moon illuminates your unconscious mind — your fears, your dreams, your hidden patterns. Pay attention to what surfaces.",
		Reversed: "Confusion lifting, or repressed fears coming to the surface.",
		Message:  "What are you afraid of that you haven't fully admitted? The Moon will show you, whether you ask it to or not.",
	},
	{
		Number: 19, Name: "The Sun", Symbol: "☀",
		Keywords: []string{"joy", "success", "vitality", "clarity"},
		Upright:  "A day of warmth, clarity, and genuine joy. The Sun invites you to step into the light — to be seen, to celebrate, to let yourself feel good about where you are.",
		Reversed: "Temporary cloudiness, blocked joy, or overconfidence.",
		Message:  "Let yourself be happy today. Not performatively — genuinely. What would that actually look like?",
	},
	{
		Number: 20, Name: "Judgement", Symbol: "📯",
		Keywords: []string{"reflection", "reckoning", "awakening", "absolution"},
		Upright:  "A moment of reckoning — not judgment from outside, but the call of your own deeper self to rise into who you actually are. Are you listening?",
		Reversed: "Avoiding self-reflection, or harsh self-judgment that keeps you stuck.",
		Message:  "What is your life asking you to wake up to?",
	},
	{
		Number: 21, Name: "The World", Symbol: "🌍",
		Keywords: []string{"completion", "integration", "achievement", "wholeness"},
		Upright:  "You have arrived — at a completion, a milestone, a moment of wholeness. The World asks you to acknowledge how far you've come before you move to what's next.",
		Reversed: "Incomplete endings, or rushing past a moment that deserves to be marked.",
		Message:  "Take a moment to recognise what you've actually accomplished. You've earned this pause.",
	},
}

// CardOfDay returns a deterministic tarot card for the given personal day and birth month.
// Same person → same card all day. Different people → likely different cards.
func CardOfDay(personalDay, birthMonth int) Card {
	// Mix personal day + birth month to get a value unique to this person + day
	index := (personalDay + birthMonth*3) % len(majorArcana)
	return majorArcana[index]
}
