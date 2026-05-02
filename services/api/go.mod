module github.com/asthrya/api

go 1.25.0

// Dependencies will be added as we build features:
// go get github.com/go-chi/chi/v5
// go get github.com/golang-jwt/jwt/v5
// go get github.com/jackc/pgx/v5
// go get github.com/joho/godotenv
// go get github.com/redis/go-redis/v9
// go get gopkg.in/yaml.v3

require (
	github.com/jackc/pgx/v5 v5.8.0
	github.com/joho/godotenv v1.5.1
)

require (
	github.com/go-chi/chi/v5 v5.2.5 // indirect
	github.com/golang-jwt/jwt/v5 v5.3.1 // indirect
	github.com/jackc/pgpassfile v1.0.0 // indirect
	github.com/jackc/pgservicefile v0.0.0-20240606120523-5a60cdf6a761 // indirect
	github.com/jackc/puddle/v2 v2.2.2 // indirect
	golang.org/x/crypto v0.49.0 // indirect
	golang.org/x/sync v0.20.0 // indirect
	golang.org/x/text v0.35.0 // indirect
	gopkg.in/yaml.v3 v3.0.1 // indirect
)
