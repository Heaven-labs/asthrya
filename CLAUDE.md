# Asthrya — The Mystical Spiritual Platform

## How to Explain Things
The user is learning app development, backend, and infra while building this project. Always explain concepts in the simplest possible terms — use analogies, plain language, and real-world comparisons. Explanations should be memorable enough that the user never forgets the concept after reading it once. Never assume prior knowledge of a concept. When introducing something new (a tool, pattern, command, or idea), explain the "why" before the "how".

## How to Build + Teach
Use this exact method for every feature:
1. **Build the whole feature first** — backend + mobile, complete, in one shot. No stopping mid-feature to explain.
2. **User runs it and sees it working** — working code on screen is the anchor for all learning.
3. **Then break it down** — go through what was built, line by line or concept by concept, at whatever depth feels right. Use judgment — explain what matters, skip boilerplate.
4. **User asks anything they didn't get** — no question is too basic.
5. **Move to next feature.**

The key insight: explaining code that already works in front of the user is 10x more effective than explaining it before they've seen it run. Build first, teach after. Use whatever teaching style — analogies, line-by-line, diagrams — that best fits the concept being explained.

## What Is This
Asthrya is a mobile-first (React Native) + web (Next.js, Phase 2) platform that provides deeply personalized spiritual readings combining astrology, numerology, palmistry, tarot, compatibility, and daily cosmic guidance. Think Co-Star meets a full mystical universe — but with a richer, more cosmic aesthetic.

## Target Audience
GenZ (18–30). Design must be mystical/cosmic: dark backgrounds, gradients, glowing elements, star particles, smooth animations. Never flat, never boring.

## Brand & Aesthetic
- Name: Asthrya (ancient, otherworldly, no real etymology — entirely ours)
- Vibe: Mystical, magical, ethereal, spiritual
- Colors: Deep space blacks, cosmic purples, glowing cyans, pink accents, gold for premium
- Typography: Modern + elegant serif for reading text
- Design references: Co-Star (minimal boldness) but MORE colorful and cosmic
- Dark mode by default, always

## Architecture Overview

### Monorepo Structure (Turborepo + Go backend)
```
asthrya/
├── apps/
│   ├── mobile/                  # React Native + Expo SDK 52
│   └── web/                     # Next.js 14 (Phase 2)
├── packages/
│   └── shared/                  # Shared TypeScript types + Zod validators
├── services/
│   └── api/                     # Go backend
│       ├── cmd/server/          # main.go entry point
│       ├── internal/
│       │   ├── handler/         # HTTP route handlers
│       │   ├── service/         # Business logic layer
│       │   ├── astrology/       # Astrology calculation engine
│       │   ├── numerology/      # Numerology calculation engine
│       │   ├── rules/           # Rule engine + YAML rule definitions
│       │   ├── reading/         # Reading generation (assembles final output)
│       │   ├── auth/            # JWT auth middleware
│       │   └── db/              # PostgreSQL queries (sqlc)
│       ├── migrations/          # SQL migration files
│       ├── pkg/                 # Public/reusable Go packages
│       ├── go.mod
│       ├── go.sum
│       └── Dockerfile
├── infra/
│   ├── docker-compose.yml       # Local dev: PostgreSQL + Redis
│   └── k8s/                     # Kubernetes (later phases)
├── .github/workflows/           # CI/CD
├── turbo.json                   # Turborepo pipeline config
├── package.json                 # Root workspace (JS side)
├── pnpm-workspace.yaml
└── CLAUDE.md                    # This file
```

### Tech Stack
- **Mobile**: React Native + Expo SDK 52 + Expo Router v3
- **State**: Zustand (client state) + TanStack Query (server state)
- **Animations**: React Native Reanimated + Lottie
- **Backend**: Go (Chi router or net/http)
- **Database**: PostgreSQL 16 (sqlc for type-safe queries)
- **Cache**: Redis (Upstash for prod, Docker for local)
- **Auth**: JWT (golang-jwt/jwt) + Supabase Auth for social login
- **Astrology**: Swiss Ephemeris (C library via cgo, or Python sidecar)
- **Deployment**: Railway (API), EAS Build (mobile), Vercel (web Phase 2)

## MVP Scope (Phase 1)

### What we ARE building
- Astrology + Numerology readings (birth date, birth time, birth place, full name)
- React Native mobile app (iOS + Android via Expo)
- Go backend API
- Rule engine with ~100 YAML-defined interpretation rules
- User auth (email + Apple + Google sign-in)
- Reading history
- Daily cosmic insight
- Mystical/cosmic UI with animations

### What we are NOT building in MVP
- NO palm reading, NO image upload, NO computer vision
- NO tarot (Phase 2)
- NO web app (Phase 2)
- NO ML models
- NO Kubernetes — simple Railway deployment

## Go Backend Conventions
- Follow standard Go project layout: cmd/, internal/, pkg/
- Use Chi router (github.com/go-chi/chi) for HTTP routing
- Use sqlc for type-safe database queries (write SQL, generate Go code)
- Use YAML files for rule definitions, loaded at server startup and cached
- All configuration via environment variables (.env files parsed with godotenv)
- Error handling: always wrap errors with context using fmt.Errorf("doing X: %w", err)
- Structured logging with slog (Go 1.21+ standard library)
- Tests: table-driven tests are preferred (Go convention)
- API responses: consistent JSON envelope { "data": ..., "error": ... }

## Mobile App Conventions
- Expo Router for navigation (file-based routing in app/ directory)
- Zustand for state management (auth, user preferences, cached data)
- TanStack Query for all API calls (never raw fetch/axios in components)
- React Native Reanimated for animations (runs on native UI thread)
- Lottie for complex pre-built animations (cosmic effects, loading states)
- All colors/fonts/spacing via theme tokens (apps/mobile/theme/)
- Components: ui/ for base, reading/ for reading-specific, cosmic/ for animated elements
- Never use inline styles — always use StyleSheet.create or theme tokens

## Key Commands
```bash
# Mobile development
pnpm dev:mobile              # Start Expo dev server

# Backend development
cd services/api && go run cmd/server/main.go   # Run API server
cd services/api && go test ./...               # Run all Go tests
cd services/api && sqlc generate               # Regenerate DB queries after SQL changes

# Infrastructure
docker compose -f infra/docker-compose.yml up -d   # Start PostgreSQL + Redis
docker compose -f infra/docker-compose.yml down     # Stop containers

# Monorepo
pnpm build                   # Build all JS/TS packages
pnpm lint                    # Lint all JS/TS packages
pnpm test                    # Run all JS/TS tests

# Deployment
eas build --platform ios     # Build iOS binary (cloud)
eas build --platform android # Build Android binary (cloud)
```

## API Endpoints (MVP)
```
POST   /api/v1/auth/register          # Create account
POST   /api/v1/auth/login             # Login → JWT
GET    /api/v1/users/me               # Get profile (auth required)
PUT    /api/v1/users/me               # Update profile/birth data
POST   /api/v1/readings/generate      # Generate astrology + numerology reading
GET    /api/v1/readings/:id           # Get specific reading
GET    /api/v1/readings               # List reading history (paginated)
GET    /api/v1/readings/daily         # Today's daily insight
GET    /api/v1/zodiac/:sign           # Static zodiac info (no auth)
```

## Database Tables (MVP)
- **users**: id, email, name, auth_provider, birth_date, birth_time, birth_place, birth_coords (jsonb), preferences (jsonb), tier, timestamps
- **readings**: id, user_id, type, input_data (jsonb), astro_profile (jsonb), num_profile (jsonb), matched_rules (jsonb), sections (jsonb), full_text, timestamps
- **rules**: id, category, subcategory, conditions (jsonb), interpretations (jsonb), weight, active, version

## Phased Roadmap
- **Phase 1 (Now)**: Astrology + Numerology, React Native app, Go API
- **Phase 2**: Next.js web app, palm image upload, hand shape classification, tarot readings
- **Phase 3**: Advanced palm line detection (ML/CV), combination readings, social sharing
- **Phase 4**: Premium subscriptions, compatibility matching, themed reading packs, public API

## Important Context
- The founder is a seasoned frontend engineer learning backend, AI/ML, and DevOps through this project
- Explain backend/Go/DevOps concepts when introducing new patterns
- Prioritize clean, idiomatic Go code with good error handling
- Keep things simple and production-ready — no over-engineering
- When suggesting Go patterns, explain WHY not just HOW

## gstack (recommended)

This project uses [gstack](https://github.com/garrytan/gstack) for AI-assisted workflows.
Install it for the best experience:

```bash
git clone --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack && ./setup --team
```

Skills like /qa, /ship, /review, /investigate, and /browse become available after install.
Use /browse for all web browsing. Use ~/.claude/skills/gstack/... for gstack file paths.
