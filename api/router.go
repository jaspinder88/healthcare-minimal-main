package main

import (
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"strings"
)

func SetupRouter(db *sql.DB) *http.ServeMux {
	a := &API{db: db}
	r := http.NewServeMux()

	// Auth endpoints (no authentication required)
	r.HandleFunc("/auth/register", LoggingMiddleware(a.RegisterHandler))
	r.HandleFunc("/auth/login", LoggingMiddleware(a.LoginHandler))

	// Protected endpoints (require authentication)
	r.HandleFunc("/auth/me", LoggingMiddleware(AuthMiddleware(a.MeHandler)))
	r.HandleFunc("/prescriptions", LoggingMiddleware(AuthMiddleware(a.PrescriptionHandler)))
	r.HandleFunc("/analytics/top-drugs", LoggingMiddleware(AuthMiddleware(a.TopDrugsHandler)))

	// Health check endpoint (no authentication required)
	r.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		if err := db.Ping(); err != nil {
			http.Error(w, "Database connection failed", http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	return r
}

// LoggingMiddleware logs HTTP requests
func LoggingMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		log.Printf("%s %s %s", r.Method, r.URL.Path, r.RemoteAddr)
		next(w, r)
	}
}

// AuthMiddleware validates JWT tokens and adds user context
func AuthMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Get token from Authorization header
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			http.Error(w, "authorization header required", http.StatusUnauthorized)
			return
		}

		tokenString := strings.TrimPrefix(authHeader, "Bearer ")
		if tokenString == authHeader {
			http.Error(w, "invalid authorization format", http.StatusUnauthorized)
			return
		}

		// Validate token
		claims, err := ValidateJWT(tokenString)
		if err != nil {
			http.Error(w, "invalid token", http.StatusUnauthorized)
			return
		}

		// Add user context to headers for handlers to use
		r.Header.Set("X-User-ID", fmt.Sprintf("%d", claims.UserID))
		r.Header.Set("X-Role", claims.Role)
		r.Header.Set("X-Email", claims.Email)
		if claims.RoleID != nil {
			r.Header.Set("X-Role-ID", fmt.Sprintf("%d", *claims.RoleID))
		}

		next(w, r)
	}
}
