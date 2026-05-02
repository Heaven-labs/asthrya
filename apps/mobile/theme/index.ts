// Asthrya Design System — "Cosmic Nebula"
// Inspired by actual nebula photography: Orion, Eagle, Pillars of Creation.
// The pinks and cyans are how real deep-space gas clouds look.
// Reference apps: Sanctuary, Nebula, CHANI, Co-Star (but MORE colorful)

export const colors = {
  // ── Backgrounds ───────────────────────────────────────────────
  bg: "#06030F",          // Event Horizon — pure void
  bgSurface: "#0A0619",   // Deep Cosmos — base layer
  bgCard: "#120D27",      // Nebula Dark — cards
  bgModal: "#1A1335",     // Cosmic Veil — modals, raised surfaces
  bgInput: "#120D27",     // same as card — inputs sit flush

  // ── Borders ───────────────────────────────────────────────────
  border: "#261C48",      // Ion Rim — subtle, not harsh
  borderBright: "#3D2D6B",// slightly brighter for focus states

  // ── Primary Accent — Nebula Rose ──────────────────────────────
  primary: "#E040A0",         // CTA buttons, active states
  primaryDim: "#B02080",      // darker variant for gradients
  primaryGlow: "#F472B6",     // text links, glow effects
  primaryMuted: "#92205A",    // muted variant

  // ── Secondary Accent — Cyan ───────────────────────────────────
  cyan: "#06B6D4",            // secondary actions, icons
  cyanGlow: "#67E8F9",        // highlights, shimmer
  cyanDim: "#0891B2",

  // ── Gold — Premium only ───────────────────────────────────────
  gold: "#F9A96C",            // premium badge, tier label

  // ── Text ──────────────────────────────────────────────────────
  textPrimary: "#F8F6FF",     // Cloud White — main readable text
  textSecondary: "#B8ADE0",   // Pale Violet — subtext, labels
  textMuted: "#7060A8",       // Deep Mauve — hints, placeholders

  // ── States ────────────────────────────────────────────────────
  error: "#FF4D6D",           // Nova Red
  success: "#2DD4BF",         // Pulsar Teal
};

export const gradients = {
  // Button gradient — rose
  button: ["#B02080", "#E040A0"] as const,
  // Subtle background bloom (use as radial gradient center)
  heroBg: ["#06030F", "#0A0619", "#0D0825"] as const,
  // Card border shimmer
  cardBorder: ["#06B6D4", "#E040A0", "#6366F1"] as const,
  // Premium gold
  premium: ["#F9A96C", "#F2C94C"] as const,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const fontSizes = {
  xs: 11,
  sm: 13,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 40,
  huge: 56,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 32,
  full: 999,
};
