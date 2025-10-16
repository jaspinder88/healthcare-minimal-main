package main

import (
	"database/sql"
	"time"
)

type User struct {
	ID           int       `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"` // Never include password hash in JSON responses
	Role         string    `json:"role"`
	RoleID       *int      `json:"role_id,omitempty"` // Foreign key to patient/physician table
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Role     string `json:"role"`    // "patient", "physician", "admin"
	Name     string `json:"name"`    // Name for patient/physician record
	RoleID   *int   `json:"role_id"` // Optional: existing patient/physician ID
}

type Patient struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type Physician struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type Drug struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

type Prescription struct {
	ID          int    `json:"id"`
	PatientID   int    `json:"patient_id"`
	PhysicianID int    `json:"physician_id"`
	DrugID      int    `json:"drug_id"`
	Quantity    int    `json:"quantity"`
	Sig         string `json:"sig"`
	CreatedAt   string `json:"created_at"`
}

// helper used in tests for top drugs
func TopDrugs(db *sql.DB, from, to string, limit int, role, roleID string) ([]map[string]interface{}, error) {
	// single performant query: aggregate on drug_id and join drugs
	baseQuery := `
SELECT d.id, d.name, SUM(p.quantity) as total
FROM prescriptions p
JOIN drugs d ON d.id = p.drug_id
WHERE p.created_at >= $1 AND p.created_at <= $2
`

	roleFilter, extraArgs := buildRoleFilter(role, roleID)
	query := baseQuery + roleFilter + `
GROUP BY d.id, d.name
ORDER BY total DESC
LIMIT $3
`

	// Prepare arguments
	args := []interface{}{from, to, limit}
	if len(extraArgs) > 0 {
		args = append(args, extraArgs...)
	}

	rows, err := db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []map[string]interface{}{}
	for rows.Next() {
		var id int
		var name string
		var total int
		if err := rows.Scan(&id, &name, &total); err != nil {
			return nil, err
		}
		out = append(out, map[string]interface{}{"id": id, "name": name, "total": total})
	}
	return out, nil
}

func buildRoleFilter(role, roleID string) (string, []interface{}) {
	switch role {
	case "admin":
		return "", []interface{}{}
	case "physician":
		// Use parameterized query to prevent SQL injection
		return " AND p.physician_id = $4", []interface{}{roleID}
	case "patient":
		return " AND p.patient_id = $4", []interface{}{roleID}
	default:
		return " AND false", []interface{}{}
	}
}
