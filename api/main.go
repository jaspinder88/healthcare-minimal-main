package main

import (
	"log"
	"net/http"
)

func main() {
	cfg := LoadConfig()
	db := MustConnect(cfg.DatabaseURL)
	defer db.Close()

	// run migrations
	RunMigrations(db)

	r := SetupRouter(db)
	log.Printf("listening on %s", cfg.Port)
	if err := http.ListenAndServe(":"+cfg.Port, r); err != nil {
		log.Fatal(err)
	}
}
