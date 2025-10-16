package main

import (
	"database/sql"
	"log"
	"os"

	_ "github.com/jackc/pgx/v5/stdlib"
)

type Config struct {
	Port        string
	DatabaseURL string
}

func LoadConfig() Config {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		log.Fatal("DATABASE_URL environment variable is required")
	}

	return Config{Port: port, DatabaseURL: dbURL}
}

func MustConnect(dsn string) *sql.DB {
	// Use pgx driver
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatal(err)
	}
	if err := db.Ping(); err != nil {
		log.Fatal(err)
	}
	return db
}

func RunMigrations(db *sql.DB) {
	b, err := os.ReadFile("migrations/001_schema.sql")
	if err != nil {
		log.Fatal(err)
	}
	if _, err := db.Exec(string(b)); err != nil {
		log.Printf("schema already applied or error: %v", err)
	}
	b2, _ := os.ReadFile("migrations/002_seed.sql")
	if len(b2) > 0 {
		if _, err := db.Exec(string(b2)); err != nil {
			log.Printf("seed may have been applied or error: %v", err)
		}
	}
}
