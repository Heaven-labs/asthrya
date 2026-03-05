#!/bin/bash
# ============================================
# Asthrya — Monorepo Initialization Script
# ============================================
# Run this script to create the complete repo structure.
# Usage: chmod +x setup.sh && ./setup.sh

set -e

echo "✨ Creating Asthrya monorepo..."

# ---- Root files ----
echo "📁 Setting up root configuration..."

# pnpm workspace
cat > pnpm-workspace.yaml << 'EOF'
packages:
  - "apps/*"
  - "packages/*"
EOF

# Root package.json
cat > package.json << 'EOF'
{
  "name": "asthrya",
  "private": true,
  "scripts": {
    "dev:mobile": "turbo dev --filter=@asthrya/mobile",
    "dev:all": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "test": "turbo test",
    "clean": "turbo clean"
  },
  "devDependencies": {
    "turbo": "^2.4.0",
    "typescript": "^5.5.0",
    "eslint": "^9.0.0",
    "prettier": "^3.3.0"
  }
}
EOF

# turbo.json
cat > turbo.json << 'EOF'
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "lint": {
      "outputs": []
    },
    "clean": {
      "cache": false
    }
  }
}
EOF

# tsconfig.base.json
cat > tsconfig.base.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
EOF

# .prettierrc
cat > .prettierrc << 'EOF'
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2
}
EOF

# .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
.pnpm-store/

# Build outputs
dist/
.turbo/
.expo/
*.tsbuildinfo

# Environment
.env
.env.local
.env.*.local

# Go
services/api/tmp/
services/api/bin/

# IDE
.vscode/settings.json
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Testing
coverage/

# Mobile builds
*.apk
*.aab
*.ipa
EOF

# .env.example
cat > .env.example << 'EOF'
# Database
DATABASE_URL=postgres://asthrya:localdev123@localhost:5432/asthrya?sslmode=disable

# Redis
REDIS_URL=redis://localhost:6379

# Auth
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=24h

# Supabase (for social auth)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# Geocoding (for birth place → coordinates)
GEOCODING_API_KEY=your-opencage-or-google-api-key

# Server
API_PORT=3000
API_ENV=development
EOF

# ---- Directory structure ----
echo "📁 Creating directory structure..."

# Apps
mkdir -p apps/mobile/{app/{auth,onboarding,"(tabs)"},components/{ui,reading,cosmic},hooks,services,stores,theme,assets}
mkdir -p apps/web

# Packages
mkdir -p packages/shared/src/{types,constants,validators}

# Services (Go backend)
mkdir -p services/api/{cmd/server,internal/{handler,service,astrology,numerology,rules/definitions/{astrology,numerology},reading,auth,db/migrations},pkg}

# Infrastructure
mkdir -p infra/k8s

# CI/CD
mkdir -p .github/workflows

# ---- Shared package ----
echo "📦 Setting up shared package..."

cat > packages/shared/package.json << 'EOF'
{
  "name": "@asthrya/shared",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsc",
    "lint": "eslint src/",
    "test": "echo 'No tests yet'"
  },
  "devDependencies": {
    "typescript": "^5.5.0"
  }
}
EOF

cat > packages/shared/tsconfig.json << 'EOF'
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
EOF

# Core shared types
cat > packages/shared/src/index.ts << 'EOF'
export * from './types/user';
export * from './types/reading';
export * from './types/astrology';
export * from './types/api';
EOF

cat > packages/shared/src/types/user.ts << 'EOF'
export interface User {
  id: string;
  email: string;
  name: string;
  birthDate: string;      // YYYY-MM-DD
  birthTime?: string;     // HH:MM (optional but recommended)
  birthPlace?: string;    // City, Country
  birthCoords?: {
    lat: number;
    lng: number;
    timezone: string;
  };
  preferences: UserPreferences;
  tier: 'free' | 'premium' | 'lifetime';
  createdAt: string;
}

export interface UserPreferences {
  interests: ('love' | 'career' | 'health' | 'growth' | 'creativity')[];
  tone: 'casual' | 'mystical' | 'direct';
}
EOF

cat > packages/shared/src/types/reading.ts << 'EOF'
export interface Reading {
  id: string;
  userId: string;
  type: 'astrology' | 'numerology' | 'combined';
  astroProfile?: AstroProfile;
  numProfile?: NumerologyProfile;
  sections: ReadingSections;
  fullText: string;
  createdAt: string;
}

export interface ReadingSections {
  overview: string;
  personality: string;
  love: string;
  career: string;
  challenges: string;
  dailyInsight?: string;
}

// Import from astrology types
import type { AstroProfile } from './astrology';
import type { NumerologyProfile } from './astrology';
EOF

cat > packages/shared/src/types/astrology.ts << 'EOF'
export const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export type ZodiacSign = typeof ZODIAC_SIGNS[number];

export const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;
export type Element = typeof ELEMENTS[number];

export interface AstroProfile {
  sunSign: ZodiacSign;
  moonSign?: ZodiacSign;
  risingSign?: ZodiacSign;
  element: Element;
  planets: PlanetPosition[];
  houses?: HousePosition[];
}

export interface PlanetPosition {
  planet: string;
  sign: ZodiacSign;
  degree: number;
  isRetrograde: boolean;
}

export interface HousePosition {
  house: number;         // 1-12
  sign: ZodiacSign;
  degree: number;
}

export interface NumerologyProfile {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  birthday: number;
  isMasterNumber: boolean;
}
EOF

cat > packages/shared/src/types/api.ts << 'EOF'
// API Request types
export interface GenerateReadingRequest {
  birthDate: string;      // YYYY-MM-DD
  birthTime?: string;     // HH:MM
  birthPlace?: string;    // City, Country
  fullName: string;
  interests?: string[];
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// API Response envelope
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  meta?: {
    page?: number;
    totalPages?: number;
    total?: number;
  };
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}
EOF

# ---- Go backend ----
echo "🔧 Setting up Go backend..."

cat > services/api/go.mod << 'EOF'
module github.com/asthrya/api

go 1.22.0

// Dependencies will be added as we build features:
// go get github.com/go-chi/chi/v5
// go get github.com/golang-jwt/jwt/v5
// go get github.com/jackc/pgx/v5
// go get github.com/joho/godotenv
// go get github.com/redis/go-redis/v9
// go get gopkg.in/yaml.v3
EOF

cat > services/api/cmd/server/main.go << 'EOF'
package main

import (
	"fmt"
	"log/slog"
	"net/http"
	"os"
)

func main() {
	// Initialize structured logger
	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	}))
	slog.SetDefault(logger)

	port := os.Getenv("API_PORT")
	if port == "" {
		port = "3000"
	}

	// Simple health check to verify the server works
	mux := http.NewServeMux()

	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ok","service":"asthrya-api"}`))
	})

	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"message":"Welcome to Asthrya API ✨","version":"0.1.0"}`))
	})

	slog.Info("Asthrya API starting", "port", port)
	addr := fmt.Sprintf(":%s", port)
	if err := http.ListenAndServe(addr, mux); err != nil {
		slog.Error("Server failed to start", "error", err)
		os.Exit(1)
	}
}
EOF

# ---- Docker Compose ----
echo "🐳 Setting up Docker Compose..."

cat > infra/docker-compose.yml << 'EOF'
version: "3.8"

services:
  postgres:
    image: postgres:16-alpine
    container_name: asthrya-db
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: asthrya
      POSTGRES_USER: asthrya
      POSTGRES_PASSWORD: localdev123
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U asthrya"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: asthrya-cache
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
EOF

# ---- GitHub Actions CI ----
echo "🔄 Setting up CI/CD..."

cat > .github/workflows/ci.yml << 'EOF'
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  # JS/TS packages
  check-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "pnpm"
      - run: pnpm install
      - run: pnpm lint
      - run: pnpm build
      - run: pnpm test

  # Go backend
  check-backend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: services/api
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version: "1.22"
      - run: go vet ./...
      - run: go test ./...
      - run: go build ./cmd/server/
EOF

# ---- Mobile app placeholder ----
echo "📱 Setting up mobile app placeholder..."

cat > apps/mobile/package.json << 'EOF'
{
  "name": "@asthrya/mobile",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "expo start",
    "build": "echo 'Mobile builds via EAS'",
    "lint": "echo 'Lint not configured yet'",
    "test": "echo 'Tests not configured yet'"
  },
  "dependencies": {
    "@asthrya/shared": "workspace:*"
  }
}
EOF

cat > apps/mobile/app/_layout.tsx << 'EOF'
// Root layout — will be set up properly with Expo Router
// This is a placeholder to validate the monorepo structure
export default function RootLayout() {
  return null;
}
EOF

# ---- Web app placeholder ----
cat > apps/web/README.md << 'EOF'
# Asthrya Web App

Phase 2 — Next.js 14 mobile-responsive web application.
Not started yet. Focus is on React Native mobile app first.
EOF

# ---- README ----
echo "📝 Creating README..."

cat > README.md << 'EOF'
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
EOF

echo ""
echo "✨ Asthrya monorepo created successfully!"
echo ""
echo "Next steps:"
echo "  1. cd asthrya"
echo "  2. git init && git add -A && git commit -m 'Initial monorepo setup'"
echo "  3. pnpm install"
echo "  4. docker compose -f infra/docker-compose.yml up -d"
echo "  5. cd services/api && go run cmd/server/main.go"
echo "  6. Open another terminal: pnpm dev:mobile"
echo ""
echo "To use Claude Code with full context:"
echo "  claude"
echo "  (Claude will automatically read CLAUDE.md)"
echo ""
EOF
