package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"os"

	"github.com/asthrya/api/internal/auth"
	"github.com/asthrya/api/internal/db"
	"github.com/asthrya/api/internal/handler"
	"github.com/asthrya/api/internal/reading"
	"github.com/asthrya/api/internal/rules"
	"github.com/asthrya/api/internal/service"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/joho/godotenv"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	}))
	slog.SetDefault(logger)

	if err := godotenv.Load(); err != nil {
		slog.Info("No .env file found, reading from environment")
	}

	dbPool, err := db.Connect(context.Background(), os.Getenv("DATABASE_URL"))
	if err != nil {
		slog.Error("Failed to connect to database", "error", err)
		os.Exit(1)
	}
	defer dbPool.Close()
	slog.Info("Connected to database")

	// Load rule engine once at startup — all rules baked into the binary via go:embed
	ruleEngine, err := rules.Load()
	if err != nil {
		slog.Error("Failed to load rule engine", "error", err)
		os.Exit(1)
	}
	slog.Info("Rule engine loaded")

	// Wire layers: DB → Service → Handler
	authSvc := service.NewAuthService(dbPool)
	authHandler := handler.NewAuthHandler(authSvc)

	userSvc := service.NewUserService(dbPool)
	userHandler := handler.NewUserHandler(userSvc, dbPool)

	readingSvc := reading.New(ruleEngine, dbPool)
	readingHandler := handler.NewReadingHandler(readingSvc, dbPool)

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	// Public
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		if err := dbPool.Ping(r.Context()); err != nil {
			writeJSON(w, http.StatusServiceUnavailable, map[string]any{"status": "unhealthy"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"status": "ok", "service": "asthrya-api"})
	})

	r.Get("/", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"message": "Asthrya API", "version": "0.1.0"})
	})

	// Auth (public — no token needed)
	r.Route("/api/v1/auth", func(r chi.Router) {
		r.Post("/register", authHandler.Register)
		r.Post("/login", authHandler.Login)
	})

	// Zodiac info (public — no auth needed)
	r.Get("/api/v1/zodiac/{sign}", handler.GetZodiac)

	// Protected — JWT required for everything below
	r.Group(func(r chi.Router) {
		r.Use(auth.Middleware)

		r.Get("/api/v1/users/me", userHandler.GetMe)
		r.Put("/api/v1/users/me", userHandler.UpdateMe)
		r.Get("/api/v1/users/streak", userHandler.GetStreak)

		// Reading endpoints
		r.Post("/api/v1/readings/generate", readingHandler.Generate)
		r.Get("/api/v1/readings/daily", readingHandler.GetDaily)
		r.Get("/api/v1/readings", readingHandler.List)
		r.Get("/api/v1/readings/{id}", readingHandler.GetByID)

		// Compatibility
		r.Post("/api/v1/readings/compatibility", handler.GetCompatibility(dbPool))
	})

	port := os.Getenv("API_PORT")
	if port == "" {
		port = "3000"
	}

	slog.Info("Asthrya API starting", "port", port)
	if err := http.ListenAndServe(fmt.Sprintf(":%s", port), r); err != nil {
		slog.Error("Server failed to start", "error", err)
		os.Exit(1)
	}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}
