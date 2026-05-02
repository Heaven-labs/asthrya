// Static numerology meanings — embedded in the client, no API call needed.
// Covers Life Path (1–9, 11, 22), Soul Urge (1–9), and Expression (1–9).

export type NumberType = "life_path" | "soul_urge" | "expression";

export interface NumberMeaning {
  number: number;
  type: NumberType;
  title: string;       // e.g. "The Creator"
  keywords: string[];
  overview: string;    // 2–3 sentences
  strengths: string[];
  challenges: string[];
  purpose: string;     // specific to life path
  famous?: string[];   // famous people with this number (optional)
}

const lifePaths: NumberMeaning[] = [
  {
    number: 1, type: "life_path", title: "The Pioneer",
    keywords: ["leadership", "independence", "originality", "courage"],
    overview: "Life Path 1 is the number of the self-made person — the original, the initiator, the one who clears a path where none existed. You came here to lead, to build, and to discover what you're capable of on your own terms.",
    strengths: ["Natural leadership presence", "Fierce independence", "Originality of thought", "Unstoppable drive when committed"],
    challenges: ["Loneliness from needing to do everything alone", "Stubbornness", "Difficulty receiving help", "Impatience with others' pace"],
    purpose: "Your purpose is to develop the courage to stand alone and to inspire others by demonstrating what one person with a clear vision can accomplish.",
  },
  {
    number: 2, type: "life_path", title: "The Mediator",
    keywords: ["cooperation", "sensitivity", "diplomacy", "intuition"],
    overview: "Life Path 2 is the number of the peacemaker — the one who feels everything, reads rooms with precision, and builds bridges between people. Your power lies not in force but in subtle influence and deep listening.",
    strengths: ["Extraordinary emotional intelligence", "Natural diplomat", "Patient and detail-oriented", "Gifted collaborator"],
    challenges: ["People-pleasing over self-advocacy", "Over-sensitivity to conflict", "Difficulty making decisions alone", "Giving too much"],
    purpose: "Your purpose is to master the art of partnership — to learn that your sensitivity is a superpower, and to teach others how to truly cooperate.",
  },
  {
    number: 3, type: "life_path", title: "The Creator",
    keywords: ["creativity", "expression", "joy", "communication"],
    overview: "Life Path 3 is the number of the artist, the communicator, the one who makes the world more beautiful and joyful simply by being in it. You came here to express — through words, art, music, humour, or anything that channels your inner world outward.",
    strengths: ["Magnetic creative energy", "Natural communicator", "Infectious enthusiasm", "Lifts others' spirits effortlessly"],
    challenges: ["Scattered focus", "Avoiding the deep work by staying on the surface", "Sensitivity to criticism", "Underestimating your own gifts"],
    purpose: "Your purpose is to fully express yourself without apology — and in doing so, give others permission to do the same.",
  },
  {
    number: 4, type: "life_path", title: "The Builder",
    keywords: ["stability", "discipline", "loyalty", "hard work"],
    overview: "Life Path 4 is the number of the builder — the one who shows up, does the work, and constructs things that last. You came here to create solid foundations, whether in systems, relationships, or physical structures.",
    strengths: ["Exceptional reliability", "Methodical and organised", "Deep loyalty", "Capable of extraordinary long-term effort"],
    challenges: ["Rigidity and resistance to change", "Overworking", "Difficulty with spontaneity", "Seeing limitations more clearly than possibilities"],
    purpose: "Your purpose is to demonstrate that real, lasting things are built one brick at a time — and that discipline applied with love is a form of artistry.",
  },
  {
    number: 5, type: "life_path", title: "The Freedom Seeker",
    keywords: ["freedom", "adventure", "change", "versatility"],
    overview: "Life Path 5 is the number of the explorer — the one who needs movement, variety, and the freedom to follow their curiosity wherever it leads. You came here to experience life fully and to model what it looks like to stay genuinely alive.",
    strengths: ["Adaptability", "Magnetic charisma", "Quick learner across many domains", "Brings aliveness and excitement"],
    challenges: ["Commitment issues", "Restlessness when life gets repetitive", "Impulsiveness", "Difficulty finishing what's started"],
    purpose: "Your purpose is to embrace freedom responsibly — to show that adventure and depth are not opposites, that you can roam and still root.",
  },
  {
    number: 6, type: "life_path", title: "The Nurturer",
    keywords: ["responsibility", "love", "service", "family"],
    overview: "Life Path 6 is the number of the caretaker — the one who feels most alive when they're in service to the people they love. You came here to create harmony, to heal, and to hold the people around you with extraordinary care.",
    strengths: ["Deep capacity for love and devotion", "Natural counsellor", "Creates beauty and warmth wherever you go", "Highly responsible"],
    challenges: ["Overgiving until depleted", "Difficulty accepting help", "Perfectionism about home and relationships", "Martyrdom patterns"],
    purpose: "Your purpose is to love well — including yourself. To learn that the most generous thing you can do is fill yourself up so you can give from abundance, not depletion.",
  },
  {
    number: 7, type: "life_path", title: "The Seeker",
    keywords: ["wisdom", "introspection", "analysis", "spirituality"],
    overview: "Life Path 7 is the number of the philosopher — the one who came here to understand, to question, to dig beneath the surface of everything. You are driven by a hunger for truth that most people never feel.",
    strengths: ["Exceptional analytical depth", "Genuine wisdom", "Strong intuition", "Sees what others miss"],
    challenges: ["Isolation and withdrawal", "Overthinking that becomes paralysis", "Difficulty trusting others", "Being too in your head"],
    purpose: "Your purpose is to seek and share wisdom — to go deep enough in your own understanding that what you find becomes a light for others who are searching.",
  },
  {
    number: 8, type: "life_path", title: "The Powerhouse",
    keywords: ["ambition", "authority", "abundance", "achievement"],
    overview: "Life Path 8 is the number of the executive — the one who came here to build power, create material success, and demonstrate what human will and intelligence can accomplish in the world.",
    strengths: ["Exceptional executive ability", "Magnetic authority", "Capable of large-scale achievement", "Understands systems and leverage"],
    challenges: ["Workaholism", "Prioritising achievement over connection", "Difficulty showing vulnerability", "All-or-nothing thinking"],
    purpose: "Your purpose is to master the relationship between power and integrity — to build something significant in the world without losing your soul or your humanity in the process.",
  },
  {
    number: 9, type: "life_path", title: "The Humanitarian",
    keywords: ["compassion", "wisdom", "completion", "universal love"],
    overview: "Life Path 9 is the number of the sage — the old soul who has been around the cosmic block and came back to give. You carry a depth of wisdom and compassion that other numbers are still growing toward.",
    strengths: ["Extraordinary empathy", "Big-picture thinking", "Natural wisdom teacher", "Capacity to forgive and release"],
    challenges: ["Difficulty letting go of the past", "Martyrdom", "Feeling alone in your understanding", "Giving so much that you lose yourself"],
    purpose: "Your purpose is completion and contribution — to synthesise everything you've learned and give it back to the world in a form that makes things more whole.",
  },
  {
    number: 11, type: "life_path", title: "The Illuminator",
    keywords: ["intuition", "inspiration", "spiritual messenger", "sensitivity"],
    overview: "Life Path 11 is a Master Number — the number of the spiritual messenger. You carry a heightened sensitivity and intuitive capacity that can feel like both gift and burden. You came here to channel insight and inspire others toward a higher vision.",
    strengths: ["Extraordinary intuition", "Inspirational presence", "Sensitive to subtle energies", "Capacity to uplift collective consciousness"],
    challenges: ["Intense sensitivity that becomes overwhelm", "Nervous energy", "Pressure to live up to the master number's demands", "Self-doubt"],
    purpose: "Your purpose is illumination — to trust what you sense and to share it, even when it feels too strange or too big. You are here to be a light, not to explain the light.",
  },
  {
    number: 22, type: "life_path", title: "The Master Builder",
    keywords: ["vision", "manifestation", "global impact", "discipline"],
    overview: "Life Path 22 is the most powerful Master Number — the number of the one who builds visions into reality at scale. You have access to both the inspiration of 11 and the practical capability of 4. What you can build, if you choose to, has the potential to outlast you.",
    strengths: ["Capacity to manifest large-scale visions", "Practical and visionary simultaneously", "Natural systems builder", "Magnetic leadership"],
    challenges: ["The weight of your own potential", "Overwhelm from the scale of what you sense is possible", "Perfectionism", "Avoiding the work because it feels too large"],
    purpose: "Your purpose is to build something that matters beyond yourself — to take the vision you carry and translate it into something real, lasting, and larger than any one person.",
  },
];

const soulUrges: NumberMeaning[] = [
  {
    number: 1, type: "soul_urge", title: "The Heart of the Pioneer",
    keywords: ["independence", "leadership", "achievement", "authenticity"],
    overview: "At your core, you long to be your own person — to forge your own path, make your own rules, and be recognised for what you alone have built. You are most deeply satisfied when you are creating something original.",
    strengths: ["Drives you toward genuine originality", "Fuels self-reliance", "Creates entrepreneurial energy"],
    challenges: ["Loneliness when independence becomes isolation", "Difficulty depending on others", "Need for recognition can become ego-driven"],
    purpose: "To lead from a place of authentic selfhood rather than ego — to create because it's true, not because it proves something.",
  },
  {
    number: 2, type: "soul_urge", title: "The Heart of the Peacemaker",
    keywords: ["harmony", "connection", "partnership", "belonging"],
    overview: "At your core, you long for peace, for deep partnership, and for the feeling of truly belonging. You are most alive when you are in genuine harmony with the people you love — when there is no pretence, no conflict, just real connection.",
    strengths: ["Creates deeply cooperative relationships", "Highly attuned to others' needs", "Natural bridge-builder"],
    challenges: ["Sacrificing your own needs for the sake of peace", "Difficulty with conflict even when necessary", "Needing approval to feel secure"],
    purpose: "To create real harmony — not the absence of conflict, but the presence of genuine understanding and care.",
  },
  {
    number: 3, type: "soul_urge", title: "The Heart of the Expresser",
    keywords: ["creativity", "joy", "self-expression", "connection"],
    overview: "At your core, you long to express yourself and be truly seen. You are most alive when you are creating, communicating, or making something that captures what you feel inside and sends it out into the world.",
    strengths: ["Drives creative output", "Connects you to joy", "Makes you magnetic and expressive"],
    challenges: ["Suppressing expression to fit in", "Fear of judgment silencing your authentic voice", "Equating self-worth with creative output"],
    purpose: "To express fully and joyfully — to stop editing yourself and let what's inside come out.",
  },
  {
    number: 4, type: "soul_urge", title: "The Heart of the Builder",
    keywords: ["security", "order", "loyalty", "stability"],
    overview: "At your core, you long for security — for a life built on solid foundations where things work, people are reliable, and you know what you're standing on. You are most at peace when there is order, purpose, and genuine loyalty around you.",
    strengths: ["Drives you to build carefully and well", "Creates exceptional reliability", "Grounds your energy"],
    challenges: ["Resistance to necessary change", "Equating safety with control", "Over-caution that limits growth"],
    purpose: "To build something real and lasting — and to trust that security comes from within, not only from external structures.",
  },
  {
    number: 5, type: "soul_urge", title: "The Heart of the Explorer",
    keywords: ["freedom", "experience", "adventure", "change"],
    overview: "At your core, you long for freedom — to move, to experience, to stay open to what life has next. You are most alive when you are in motion, whether physically, intellectually, or emotionally.",
    strengths: ["Keeps you genuinely curious and alive", "Drives exploration and new experience", "Creates resilience and adaptability"],
    challenges: ["Equating commitment with confinement", "Running from depth in favour of novelty", "Restlessness that becomes avoidance"],
    purpose: "To live fully and freely — and to discover that depth and freedom are not opposites.",
  },
  {
    number: 6, type: "soul_urge", title: "The Heart of the Nurturer",
    keywords: ["love", "service", "family", "harmony"],
    overview: "At your core, you long to love and be loved — to create a home, in the broadest sense, where people feel safe and cared for. You are most deeply satisfied when you are genuinely in service to the people you love.",
    strengths: ["Creates extraordinary depth of care", "Drives you toward genuine contribution", "Makes your love real and practical"],
    challenges: ["Overextending until resentment builds", "Conditional love disguised as sacrifice", "Neglecting your own needs"],
    purpose: "To love from fullness rather than from need — to give because it's true, not because it earns love in return.",
  },
  {
    number: 7, type: "soul_urge", title: "The Heart of the Seeker",
    keywords: ["wisdom", "truth", "depth", "inner life"],
    overview: "At your core, you long for understanding — for truth that goes deeper than the surface, for knowledge that feels like knowing. You are most alive when you are in genuine inquiry, following a question that truly matters to you.",
    strengths: ["Drives you toward genuine wisdom", "Creates exceptional analytical depth", "Keeps you connected to what's real"],
    challenges: ["Withdrawal and isolation as a defence", "Overthinking that separates you from life", "Difficulty trusting what can't be proven"],
    purpose: "To seek truth — and to trust that sharing what you find is not oversharing, it is your purpose.",
  },
  {
    number: 8, type: "soul_urge", title: "The Heart of the Achiever",
    keywords: ["achievement", "power", "abundance", "recognition"],
    overview: "At your core, you long to make a significant mark — to build something that matters, to be recognised for your capability, and to experience material and professional success as a reflection of who you are.",
    strengths: ["Drives you toward genuine achievement", "Creates executive presence", "Connects effort to result clearly"],
    challenges: ["Defining yourself entirely through achievement", "Difficulty resting without guilt", "Confusing power with worth"],
    purpose: "To achieve meaningfully — to build power without losing humanity, and to recognise that who you are is not the same as what you've done.",
  },
  {
    number: 9, type: "soul_urge", title: "The Heart of the Giver",
    keywords: ["compassion", "service", "wisdom", "completion"],
    overview: "At your core, you long to give — to contribute something meaningful, to be part of a larger story, to make the world more whole through your presence in it. You are most alive when you are in genuine service to something beyond yourself.",
    strengths: ["Creates extraordinary capacity for compassion", "Drives you toward meaningful contribution", "Connects you to the bigger picture"],
    challenges: ["Martyrdom and self-sacrifice without boundaries", "Difficulty receiving", "Feeling alone in your understanding"],
    purpose: "To give from wholeness — to discover that you can be in genuine service without disappearing, and that your wholeness makes your giving more real.",
  },
];

const expressionNumbers: NumberMeaning[] = lifePaths.slice(0, 9).map((lp) => ({
  ...lp,
  type: "expression" as NumberType,
  title: lp.title.replace("The ", "Expression of the "),
  overview: `Expression number ${lp.number} reveals how your natural talents manifest in the world — the gifts you carry in your name, the skills that come easily and naturally to you. ` + lp.overview,
}));

// ── Public API ─────────────────────────────────────────────────────────────────

export function getNumberMeaning(num: number, type: NumberType): NumberMeaning | null {
  const list =
    type === "life_path" ? lifePaths :
    type === "soul_urge" ? soulUrges :
    expressionNumbers;

  return list.find((m) => m.number === num) ?? null;
}

export const TYPE_LABELS: Record<NumberType, string> = {
  life_path: "Life Path",
  soul_urge: "Soul Urge",
  expression: "Expression",
};
