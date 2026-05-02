# Asthrya — Build Workflow

A snapshot of what's shipped, what's mid-flight, and what's queued. Update this file as features land.

---

## Phase 1 (MVP) — Status

### Infrastructure & Setup — done
- Monorepo (Turborepo + pnpm workspaces)
- Go API service skeleton (`services/api`) with Chi router
- PostgreSQL + Redis via `infra/docker-compose.yml`
- DB migrations: `001_init.sql` (users, readings, rules), `002_readings_full_data.sql`
- CI workflow stub (`.github/workflows/ci.yml`)
- Shared TypeScript types package (`packages/shared`)

### Backend — done
- Auth handlers: `register`, `login`, JWT issuing + middleware
- Users handler: `GET /me`, `PUT /me` (update birth data)
- Readings handler: `generate`, `getById`, `list`, `daily`
- Zodiac handler: static `GET /zodiac/:sign`
- Compatibility handler scaffold
- Tarot module scaffold (`internal/tarot`)
- Astrology engine (`internal/astrology`) — sun sign, element, ruler from birth date
- Numerology engine (`internal/numerology`) — life path, expression, soul urge, personal day
- Rule engine (`internal/rules`) — YAML-driven interpretation rules
- Reading assembler (`internal/reading`) — composes astro + num + matched rules into sections

### Mobile — done
- Expo Router v3 setup with grouped routes: `(auth)`, `(onboarding)`, `(app)`
- Zustand stores: `auth`, `onboarding`
- TanStack Query wired to Go API via `lib/api`
- Auth flow: `welcome`, `sign-in`, `sign-up`
- Onboarding flow: `birth-date`, `birth-time` (skippable), `birth-place`
- App tabs: `home`, `history`, `compatibility`, `profile`
- Reading detail screen: `(app)/reading/[id]`
- Static screens: `zodiac/[sign]`, `number/[n]`
- Theme tokens: `theme/index.ts` (cosmic palette, spacing, radius, fontSizes)

### Cosmic animation kit — done
Located in `apps/mobile/components/cosmic/`:
- `StarField` — twinkling dots + periodic shooting stars
- `FadeUp` — staggered entrance (opacity + translateY)
- `GlowingCard` — pulsing shadow/border for "alive" content
- `CosmicButton` — gradient + traveling shimmer + press scale
- `CosmicLoader` — three orbiting dots (rose / cyan / gold)
- `PulsingFire` — animated streak badge

Applied to **every** screen: auth (3), onboarding (3), home, reading detail.

---

## Phase 1 — Still to do

### Backend
- [ ] Swiss Ephemeris integration (real planetary positions — currently sun-sign only)
- [ ] Reading caching layer in Redis (avoid re-running rule engine)
- [ ] Rate limiting on `/readings/generate`
- [ ] Rule engine: expand from seed rules → ~100 interpretations
- [ ] Daily cosmic insight content pool (currently single template)
- [ ] Apple Sign In + Google Sign In (Supabase Auth)
- [ ] Email verification + password reset flow
- [ ] Reading sharing (public read-only URL or share image)
- [ ] Structured logging tuning + request IDs

### Mobile
- [ ] Profile screen polish (currently scaffolded — wire up edit birth data, sign-out, tier badge)
- [ ] History screen polish + cosmic animation kit pass
- [ ] Compatibility screen — full UX (partner birth input + result render)
- [ ] Zodiac & number static screens — apply cosmic kit
- [ ] Empty states across history / compatibility
- [ ] Error boundary + toast system
- [ ] Offline mode (cache last reading via TanStack Query persist)
- [ ] Haptics on key interactions (button press, reading reveal)
- [ ] Splash screen + app icon (currently Expo defaults)
- [ ] Accessibility pass (labels, focus order, dynamic type)

### Infra & Release
- [ ] Railway deployment for Go API
- [ ] Production Postgres + Upstash Redis
- [ ] EAS build config (iOS + Android)
- [ ] Sentry / error reporting wired in mobile + backend
- [ ] Analytics events (sign-up, reading generated, daily open)
- [ ] Privacy policy + terms (required for App Store)

---

## Phase 2 — Backlog

- Tarot readings (handler scaffold exists; needs deck data + draw logic + UI)
- Next.js web app (`apps/web`)
- Palm image upload + hand shape classification
- Push notifications (daily cosmic ping)
- Journaling feature (per-reading reflection)
- Birth chart visualization (SVG wheel)

## Phase 3 — Future

- Palm line detection (CV/ML)
- Combination readings (astro × tarot × numerology)
- Social sharing (cosmic card images)
- Premium tier + paywall

---

## Active focus

> _Cosmic animation kit complete. Next natural step: backend hardening (Swiss Ephemeris OR rate limiting OR Apple/Google sign-in) so the app feels real on a fresh device._
