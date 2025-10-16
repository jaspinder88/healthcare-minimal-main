package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"
)

type API struct {
	db *sql.DB
}

// POST /prescriptions
func (a *API) PrescriptionHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Get user info from JWT middleware
	role := r.Header.Get("X-Role")
	roleIDStr := r.Header.Get("X-Role-ID")

	if role == "patient" {
		http.Error(w, "patients cannot create prescriptions", http.StatusForbidden)
		return
	}
	var p Prescription
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		http.Error(w, "invalid json", http.StatusBadRequest)
		return
	}
	// basic validation
	if p.PatientID == 0 || p.PhysicianID == 0 || p.DrugID == 0 || p.Quantity <= 0 || p.Sig == "" {
		http.Error(w, "missing fields or invalid", http.StatusBadRequest)
		return
	}
	// RBAC: if physician role, ensure JWT role_id matches and physician can only create for their patients
	if role == "physician" {
		if roleIDStr == "" || roleIDStr != strconv.Itoa(p.PhysicianID) {
			http.Error(w, "physician id mismatch", http.StatusForbidden)
			return
		}
		// ensure physician-patient link exists
		var exists bool
		err := a.db.QueryRow("SELECT EXISTS(SELECT 1 FROM physician_patients WHERE physician_id=$1 AND patient_id=$2)", p.PhysicianID, p.PatientID).Scan(&exists)
		if err != nil || !exists {
			http.Error(w, "physician not linked to patient", http.StatusForbidden)
			return
		}
	}
	// insert
	now := time.Now().UTC()
	var id int
	err := a.db.QueryRow(`INSERT INTO prescriptions (patient_id, physician_id, drug_id, quantity, sig, created_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`, p.PatientID, p.PhysicianID, p.DrugID, p.Quantity, p.Sig, now).Scan(&id)
	if err != nil {
		http.Error(w, fmt.Sprintf("db error: %v", err), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{"id": id})
}

// GET /analytics/top-drugs
func (a *API) TopDrugsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	role := r.Header.Get("X-Role")
	roleID := r.Header.Get("X-User-ID") // general header for patient/physician id
	from := r.URL.Query().Get("from")
	to := r.URL.Query().Get("to")
	limitStr := r.URL.Query().Get("limit")

	// Default values
	if from == "" {
		from = "2020-01-01"
	}
	if to == "" {
		to = time.Now().UTC().Format("2006-01-02")
	}

	limit := 10
	if limitStr != "" {
		if parsedLimit, err := strconv.Atoi(limitStr); err == nil && parsedLimit > 0 {
			limit = parsedLimit
		}
	}

	// Role-based access control
	if role == "" {
		http.Error(w, "X-Role header required", http.StatusUnauthorized)
		return
	}

	if (role == "physician" || role == "patient") && roleID == "" {
		http.Error(w, "X-User-ID header required for this role", http.StatusUnauthorized)
		return
	}

	// Get top drugs
	drugs, err := TopDrugs(a.db, from, to, limit, role, roleID)
	if err != nil {
		http.Error(w, fmt.Sprintf("database error: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"drugs": drugs,
		"from":  from,
		"to":    to,
		"limit": limit,
	})
}

// POST /auth/register
func (a *API) RegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid json", http.StatusBadRequest)
		return
	}

	// Validate required fields
	if req.Email == "" || req.Password == "" || req.Role == "" {
		http.Error(w, "email, password, and role are required", http.StatusBadRequest)
		return
	}

	// Validate role
	if req.Role != "patient" && req.Role != "physician" && req.Role != "admin" {
		http.Error(w, "role must be patient, physician, or admin", http.StatusBadRequest)
		return
	}

	// Check if user already exists
	var exists bool
	err := a.db.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE email=$1)", req.Email).Scan(&exists)
	if err != nil {
		http.Error(w, "database error", http.StatusInternalServerError)
		return
	}
	if exists {
		http.Error(w, "user with this email already exists", http.StatusConflict)
		return
	}

	// Hash password
	hashedPassword, err := HashPassword(req.Password)
	if err != nil {
		http.Error(w, "error processing password", http.StatusInternalServerError)
		return
	}

	// Start transaction
	tx, err := a.db.Begin()
	if err != nil {
		http.Error(w, "database error", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	var roleID *int
	now := time.Now().UTC()

	// Create patient/physician record if needed
	if req.Role == "patient" {
		if req.RoleID == nil {
			// Create new patient
			if req.Name == "" {
				http.Error(w, "name is required when creating new patient", http.StatusBadRequest)
				return
			}
			var patientID int
			err = tx.QueryRow("INSERT INTO patients (name) VALUES ($1) RETURNING id", req.Name).Scan(&patientID)
			if err != nil {
				http.Error(w, "error creating patient record", http.StatusInternalServerError)
				return
			}
			roleID = &patientID
		} else {
			roleID = req.RoleID
		}
	} else if req.Role == "physician" {
		if req.RoleID == nil {
			// Create new physician
			if req.Name == "" {
				http.Error(w, "name is required when creating new physician", http.StatusBadRequest)
				return
			}
			var physicianID int
			err = tx.QueryRow("INSERT INTO physicians (name) VALUES ($1) RETURNING id", req.Name).Scan(&physicianID)
			if err != nil {
				http.Error(w, "error creating physician record", http.StatusInternalServerError)
				return
			}
			roleID = &physicianID
		} else {
			roleID = req.RoleID
		}
	}

	// Create user record
	var userID int
	err = tx.QueryRow(`
		INSERT INTO users (email, password_hash, role, role_id, created_at, updated_at) 
		VALUES ($1, $2, $3, $4, $5, $6) 
		RETURNING id`,
		req.Email, hashedPassword, req.Role, roleID, now, now).Scan(&userID)
	if err != nil {
		http.Error(w, "error creating user", http.StatusInternalServerError)
		return
	}

	// Commit transaction
	if err = tx.Commit(); err != nil {
		http.Error(w, "error completing registration", http.StatusInternalServerError)
		return
	}

	// Create user object for response
	user := User{
		ID:        userID,
		Email:     req.Email,
		Role:      req.Role,
		RoleID:    roleID,
		CreatedAt: now,
		UpdatedAt: now,
	}

	// Generate JWT token
	token, err := GenerateJWT(user)
	if err != nil {
		http.Error(w, "error generating token", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(LoginResponse{
		Token: token,
		User:  user,
	})
}

// POST /auth/login
func (a *API) LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid json", http.StatusBadRequest)
		return
	}

	if req.Email == "" || req.Password == "" {
		http.Error(w, "email and password are required", http.StatusBadRequest)
		return
	}

	// Get user from database
	var user User
	err := a.db.QueryRow(`
		SELECT id, email, password_hash, role, role_id, created_at, updated_at 
		FROM users 
		WHERE email = $1`,
		req.Email).Scan(&user.ID, &user.Email, &user.PasswordHash, &user.Role, &user.RoleID, &user.CreatedAt, &user.UpdatedAt)

	if err == sql.ErrNoRows {
		http.Error(w, "invalid credentials", http.StatusUnauthorized)
		return
	}
	if err != nil {
		http.Error(w, "database error", http.StatusInternalServerError)
		return
	}

	// Check password
	if !CheckPasswordHash(req.Password, user.PasswordHash) {
		http.Error(w, "invalid credentials", http.StatusUnauthorized)
		return
	}

	// Generate JWT token
	token, err := GenerateJWT(user)
	if err != nil {
		http.Error(w, "error generating token", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(LoginResponse{
		Token: token,
		User:  user,
	})
}

// GET /auth/me - Get current user info
func (a *API) MeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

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

	// Get fresh user data from database
	var user User
	err = a.db.QueryRow(`
		SELECT id, email, role, role_id, created_at, updated_at 
		FROM users 
		WHERE id = $1`,
		claims.UserID).Scan(&user.ID, &user.Email, &user.Role, &user.RoleID, &user.CreatedAt, &user.UpdatedAt)

	if err == sql.ErrNoRows {
		http.Error(w, "user not found", http.StatusNotFound)
		return
	}
	if err != nil {
		http.Error(w, "database error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(user)
}
