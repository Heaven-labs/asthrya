# ✨ Asthrya

**The mystical spiritual platform.**

Asthrya combines astrology, numerology, palmistry, tarot, and cosmic guidance into one beautifully crafted experience. Built for GenZ with a mystical, cosmic aesthetic.

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Start local databases
docker compose -f infra/docker-compose.yml up -d

# 3. Copy environment variables
cp .env.example .env

# 4. Start the Go API
cd services/api && go run cmd/server/main.go

# 5. Start the mobile app (new terminal)
pnpm dev:mobile
```

## Architecture

| Layer | Tech | Location |
|-------|------|----------|
| Mobile | React Native + Expo | `apps/mobile/` |
| Web | Next.js (Phase 2) | `apps/web/` |
| Backend | Go + Chi | `services/api/` |
| Shared Types | TypeScript | `packages/shared/` |
| Database | PostgreSQL | via Docker |
| Cache | Redis | via Docker |

## Current Phase

**Phase 1 (MVP):** Astrology + Numerology readings via React Native mobile app.

See [CLAUDE.md](./CLAUDE.md) for full project context.
